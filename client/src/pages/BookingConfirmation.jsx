import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./styles/LegalUtility.css";
import { publicApi } from "../api/publicApi";

function formatTelHref(phone) {
  if (!phone) return "#";
  return `tel:${String(phone).replace(/[^\d+]/g, "")}`;
}

export default function BookingConfirmation() {
  const location = useLocation();
  const [clinicPhone, setClinicPhone] = useState("");

  useEffect(() => {
    let ignore = false;
    publicApi
      .getClinicSettings()
      .then((res) => {
        if (ignore) return;
        const s = res?.data ?? res?.settings ?? res ?? null;
        setClinicPhone(s?.phone || s?.primaryPhone || "");
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  const details = useMemo(() => {
    const appt = location.state?.appointment;
    const params = new URLSearchParams(location.search);

    return {
      ref: appt?.referenceCode || appt?._id || params.get("ref") || "Pending Assignment",
      dentist:
        appt?.dentistName ||
        appt?.dentist?.name ||
        params.get("dentist") ||
        "Any Available Dentist",
      date:
        appt?.preferredDate ||
        params.get("date") ||
        "Requested Slot Under Review",
      time: appt?.preferredTime || params.get("time") || "Preferred Window",
    };
  }, [location.state, location.search]);

  return (
    <main className="lu-page min-h-screen py-12 sm:py-16 lg:py-20">
      <div className="lu-container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="lu-card rounded-2xl sm:rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b lu-divider">
            <div>
              <span className="lu-eyebrow inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider">
                <span className="lu-dot" aria-hidden="true" />
                Pending Clinic Confirmation
              </span>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-3">
                Booking Request Summary
              </h1>
            </div>
            <div className="lu-callout rounded-2xl px-4 py-2.5 text-left sm:text-right">
              <span className="block text-[11px] font-semibold uppercase tracking-wider lu-kicker">
                Reference No.
              </span>
              <span className="text-base font-semibold">{details.ref}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="lu-callout rounded-2xl p-4">
              <span className="block text-xs font-semibold uppercase tracking-wider lu-kicker">
                Requested Dentist
              </span>
              <p className="font-semibold mt-1">{details.dentist}</p>
            </div>
            <div className="lu-callout rounded-2xl p-4">
              <span className="block text-xs font-semibold uppercase tracking-wider lu-kicker">
                Requested Date &amp; Time
              </span>
              <p className="font-semibold mt-1">
                {details.date} · {details.time}
              </p>
            </div>
          </div>

          <p className="text-sm leading-relaxed lu-intro">
            Our reception team will verify dentist availability and confirm
            your final slot via phone, WhatsApp, or email.
            {clinicPhone && (
              <>
                {" "}
                Need to make a change? Call{" "}
                <a
                  href={formatTelHref(clinicPhone)}
                  className="underline font-semibold"
                >
                  {clinicPhone}
                </a>
                .
              </>
            )}
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/treatments"
              className="lu-btn lu-btn-primary px-6 py-3 rounded-full text-sm font-semibold"
            >
              Explore Treatments
            </Link>
            <Link
              to="/booking-cancellation"
              className="lu-btn lu-btn-secondary px-5 py-3 rounded-full text-sm font-medium"
            >
              Need to Cancel?
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
