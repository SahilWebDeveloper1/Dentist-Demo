import Appointment, { APPOINTMENT_STATUS } from "../models/Appointment.js";
import Dentist from "../models/Dentist.js";
import Treatment from "../models/Treatment.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendEmail } from "../utils/sendEmail.js";

// POST /api/v1/appointments (Public)
export const createAppointmentRequest = asyncHandler(async (req, res) => {
  const payload = { ...req.body, requestIp: req.ip };

  if (payload.preferredDentist) {
    const dentist = await Dentist.findById(payload.preferredDentist).select("fullName");
    if (dentist) payload.preferredDentistLabel = dentist.fullName;
  }

  if (payload.treatment) {
    const treatment = await Treatment.findById(payload.treatment).select("name");
    if (treatment) payload.treatmentLabel = treatment.name;
  }

  const appointment = await Appointment.create(payload);

  const formattedDate = new Date(appointment.preferredDate).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  // 1. Patient booking request acknowledgement
  await sendEmail({
    to: appointment.email,
    recipientName: appointment.fullName,
    subject: `Appointment Request Received (${appointment.referenceNumber})`,
    notificationType: "appointment_request_ack",
    appointmentId: appointment._id,
    html: `<p>Dear ${appointment.fullName},</p>
           <p>Thank you for submitting an appointment request with Serene Dental Studio.</p>
           <p><strong>Reference:</strong> ${appointment.referenceNumber}<br/>
           <strong>Requested Dentist:</strong> ${appointment.preferredDentistLabel}<br/>
           <strong>Treatment:</strong> ${appointment.treatmentLabel}<br/>
           <strong>Requested Slot:</strong> ${formattedDate} at ${appointment.preferredTime}<br/>
           <strong>Status:</strong> Pending Clinic Confirmation</p>
           <p>Our reception team will verify dentist availability and confirm your final slot shortly.</p>`,
    text: `Request ${appointment.referenceNumber} received for ${formattedDate} at ${appointment.preferredTime}. Status: Pending Clinic Confirmation.`,
  });

  // 2. Receptionist new appointment notification
  if (process.env.RECEPTION_EMAIL) {
    await sendEmail({
      to: process.env.RECEPTION_EMAIL,
      recipientName: "Clinic Reception",
      subject: `New Appointment Request: ${appointment.fullName} (${appointment.referenceNumber})`,
      notificationType: "receptionist_new_request",
      appointmentId: appointment._id,
      html: `<p>New appointment request received:</p>
             <p><strong>Ref:</strong> ${appointment.referenceNumber}<br/>
             <strong>Patient:</strong> ${appointment.fullName} (${appointment.patientType})<br/>
             <strong>Phone:</strong> ${appointment.phone} | <strong>Email:</strong> ${appointment.email}<br/>
             <strong>Dentist:</strong> ${appointment.preferredDentistLabel}<br/>
             <strong>Treatment:</strong> ${appointment.treatmentLabel}<br/>
             <strong>Preferred:</strong> ${formattedDate} at ${appointment.preferredTime}</p>`,
      text: `New request ${appointment.referenceNumber} from ${appointment.fullName} (${appointment.phone}) for ${formattedDate} at ${appointment.preferredTime}.`,
    });
  }

  res.status(201).send({
    success: true,
    appointment: {
      referenceNumber: appointment.referenceNumber,
      fullName: appointment.fullName,
      patientType: appointment.patientType,
      dentist: appointment.preferredDentistLabel,
      treatment: appointment.treatmentLabel,
      preferredDate: appointment.preferredDate,
      preferredTime: appointment.preferredTime,
      alternativeTime: appointment.alternativeTime,
      status: appointment.status,
    },
  });
});

// POST /api/v1/appointments/cancel (Public with reference + phone/email check)
export const cancelAppointmentByPatient = asyncHandler(async (req, res, next) => {
  const { referenceNumber, phoneOrEmail, cancellationReason } = req.body;
  const contact = phoneOrEmail.trim().toLowerCase();

  const appointment = await Appointment.findOne({
    referenceNumber: referenceNumber.toUpperCase(),
  });

  if (
    !appointment ||
    (appointment.email.toLowerCase() !== contact &&
      appointment.phone.trim().toLowerCase() !== contact)
  ) {
    return next(
      new AppError("No matching appointment found for that reference and contact.", 404)
    );
  }

  if (appointment.status === APPOINTMENT_STATUS.CANCELLED) {
    return next(new AppError("This appointment is already cancelled.", 400));
  }

  appointment.status = APPOINTMENT_STATUS.CANCELLED;
  appointment.cancellationReason = cancellationReason || "Cancelled by patient";
  appointment.cancelledAt = new Date();
  await appointment.save();

  await sendEmail({
    to: appointment.email,
    recipientName: appointment.fullName,
    subject: `Appointment Cancelled (${appointment.referenceNumber})`,
    notificationType: "appointment_cancelled",
    appointmentId: appointment._id,
    html: `<p>Dear ${appointment.fullName},</p>
           <p>Your appointment request <strong>${appointment.referenceNumber}</strong> has been cancelled as requested.</p>`,
    text: `Your appointment ${appointment.referenceNumber} has been cancelled.`,
  });

  res.status(200).send({
    success: true,
    message: "Appointment cancelled successfully",
    referenceNumber: appointment.referenceNumber,
    status: appointment.status,
  });
});

// GET /api/v1/appointments (Admin / Receptionist)
export const getAllAppointments = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const skip = (Number(page) - 1) * Number(limit);

  const [appointments, total] = await Promise.all([
    Appointment.find(filter)
      .select("+handledBy")
      .populate("preferredDentist", "fullName slug")
      .populate("confirmedDentist", "fullName slug")
      .populate("treatment", "name slug")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Appointment.countDocuments(filter),
  ]);

  res.status(200).send({
    success: true,
    total,
    page: Number(page),
    appointments,
  });
});

// PATCH /api/v1/appointments/:id (Admin / Receptionist)
export const updateAppointmentStatus = asyncHandler(async (req, res, next) => {
  const appointment = await Appointment.findById(req.params.id).select(
    "+handledBy"
  );

  if (!appointment) {
    return next(new AppError("Appointment not found", 404));
  }

  const { status, confirmedDentist, confirmedDate, confirmedTime } =
    req.body;

  appointment.status = status;
  appointment.handledBy = req.user._id;
  if (confirmedDentist !== undefined) appointment.confirmedDentist = confirmedDentist;
  if (confirmedDate !== undefined) appointment.confirmedDate = confirmedDate;
  if (confirmedTime !== undefined) appointment.confirmedTime = confirmedTime;
  if (status === APPOINTMENT_STATUS.CANCELLED) {
    appointment.cancelledAt = new Date();
  }

  await appointment.save();

  const notifyMap = {
    [APPOINTMENT_STATUS.CONFIRMED]: {
      type: "appointment_confirmed",
      subject: `Appointment Confirmed (${appointment.referenceNumber})`,
      line: "Your dental appointment is confirmed.",
    },
    [APPOINTMENT_STATUS.RESCHEDULED]: {
      type: "appointment_rescheduled",
      subject: `Appointment Rescheduled (${appointment.referenceNumber})`,
      line: "Your dental appointment has been rescheduled.",
    },
    [APPOINTMENT_STATUS.CANCELLED]: {
      type: "appointment_cancelled",
      subject: `Appointment Cancelled (${appointment.referenceNumber})`,
      line: "Your dental appointment has been cancelled.",
    },
    [APPOINTMENT_STATUS.REJECTED]: {
      type: "appointment_rejected",
      subject: `Appointment Slot Unavailable (${appointment.referenceNumber})`,
      line: "Unfortunately the requested slot is unavailable. Please call +91 98100 00000 to pick another time.",
    },
  };

  const emailInfo = notifyMap[status];
  if (emailInfo) {
    const finalDate = appointment.confirmedDate || appointment.preferredDate;
    const finalTime = appointment.confirmedTime || appointment.preferredTime;
    const dateStr = new Date(finalDate).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

    await sendEmail({
      to: appointment.email,
      recipientName: appointment.fullName,
      subject: emailInfo.subject,
      notificationType: emailInfo.type,
      appointmentId: appointment._id,
      triggeredBy: req.user._id,
      html: `<p>Dear ${appointment.fullName},</p><p>${emailInfo.line}</p><p><strong>Reference:</strong> ${appointment.referenceNumber}<br/><strong>Date &amp; Time:</strong> ${dateStr} at ${finalTime}</p>`,
      text: `${emailInfo.line} Ref: ${appointment.referenceNumber} (${dateStr} at ${finalTime}).`,
    });
  }

  res.status(200).send({
    success: true,
    appointment,
  });
});
