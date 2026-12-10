import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./styles/contactUs.css";
import { publicApi } from "../api/publicApi";

import clinicHeroImg from "../assets/about-clinic-hero.png";

function formatTelHref(phone) {
  if (!phone) return "#";
  return `tel:${String(phone).replace(/[^\d+]/g, "")}`;
}

function formatWaHref(whatsapp) {
  if (!whatsapp) return "#";
  const digits = String(whatsapp).replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : "#";
}

export default function ContactUs() {
  const [settings, setSettings] = useState(null);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [settingsError, setSettingsError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "General Inquiry",
    message: "",
    consent: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function loadSettings() {
      try {
        setLoadingSettings(true);
        setSettingsError("");
        const res = await publicApi.getClinicSettings();
        if (ignore) return;
        const data = res?.data ?? res?.settings ?? res ?? null;
        setSettings(data);
      } catch (err) {
        if (!ignore) {
          setSettingsError(
            err?.message || "Unable to load clinic contact details right now."
          );
        }
      } finally {
        if (!ignore) setLoadingSettings(false);
      }
    }

    loadSettings();
    return () => {
      ignore = true;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    setSubmitted(false);

    if (!formData.consent) {
      setSubmitError("Please provide consent so our team can respond to you.");
      return;
    }

    if (!formData.phone.trim() && !formData.email.trim()) {
      setSubmitError("Please provide at least a phone number or an email address.");
      return;
    }

    try {
      setSubmitting(true);
      await publicApi.submitContactMessage({
        name: formData.name.trim(),
        email: formData.email.trim() || undefined,
        phone: formData.phone.trim() || undefined,
        subject: formData.subject.trim(),
        message: formData.message.trim(),
        consent: formData.consent,
      });

      setSubmitted(true);
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "General Inquiry",
        message: "",
        consent: false,
      });
    } catch (err) {
      setSubmitError(
        err?.message || "Failed to send your message. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const clinicName = settings?.clinicName || "Serene Dental Studio";
  const primaryPhone = settings?.phone || settings?.primaryPhone || "";
  const secondaryPhone = settings?.secondaryPhone || "";
  const whatsappNumber = settings?.whatsapp || primaryPhone;
  const email = settings?.email || "";
  const address = settings?.address || "";
  const openingHours = Array.isArray(settings?.openingHours)
    ? settings.openingHours
    : [];
  const socialLinks = settings?.socialLinks || {};
  const visitorGuide = Array.isArray(settings?.visitorGuide)
    ? settings.visitorGuide
    : [];

  return (
    <main className="contact-page min-h-screen">
      {/* ===== 10.1 Contact Hero ===== */}
      <section
        className="contact-hero relative overflow-hidden py-12 sm:py-16 lg:py-20"
        aria-labelledby="contact-hero-heading"
      >
        <div className="contact-container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="contact-eyebrow inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium tracking-wide uppercase">
                <span className="contact-eyebrow-dot" aria-hidden="true" />
                Get In Touch
              </span>

              <h1
                id="contact-hero-heading"
                className="contact-hero-title font-semibold tracking-tight"
              >
                Contact Our Clinic
              </h1>

              <p className="contact-intro text-base sm:text-lg leading-relaxed max-w-xl">
                Have a question about a treatment, need help finding us, or want
                to check dentist availability? Reach out by phone, WhatsApp, or
                the message form below.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to="/book-appointment"
                  className="contact-btn contact-btn-primary inline-flex items-center justify-center px-6 py-3.5 rounded-full text-sm font-semibold"
                >
                  Book Appointment
                </Link>
                {whatsappNumber && (
                  <a
                    href={formatWaHref(whatsappNumber)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-btn contact-btn-secondary inline-flex items-center justify-center px-5 py-3.5 rounded-full text-sm font-medium"
                  >
                    WhatsApp Clinic
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <figure className="contact-hero-media relative rounded-2xl sm:rounded-3xl overflow-hidden">
                <img
                  src={settings?.heroImage || clinicHeroImg}
                  alt={`${clinicName} reception and waiting lounge`}
                  className="contact-hero-img w-full h-full object-cover"
                />
                <figcaption className="contact-hero-caption px-4 py-3 sm:px-5 sm:py-3.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-medium">
                    {settings?.heroCaption || clinicName}
                  </span>
                  {settings?.accessibilityBadge && (
                    <span className="contact-caption-tag px-2.5 py-1 rounded-full text-[11px] font-medium">
                      {settings.accessibilityBadge}
                    </span>
                  )}
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* ===== 10.2 Contact Information & 10.3 Opening Hours ===== */}
      <section className="contact-details py-12 sm:py-16 lg:py-20">
        <div className="contact-container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {settingsError && (
            <div
              role="alert"
              className="contact-notice-box rounded-2xl p-4 mb-6 text-sm"
            >
              {settingsError}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* 10.2 Contact Information */}
            <div className="lg:col-span-5 space-y-5">
              <div className="contact-info-card rounded-2xl sm:rounded-3xl p-6 sm:p-7 space-y-5">
                <div>
                  <span className="contact-kicker text-xs font-semibold uppercase tracking-wider">
                    Clinic Details
                  </span>
                  <h2 className="text-xl sm:text-2xl font-semibold mt-1">
                    {clinicName}
                  </h2>
                </div>

                {loadingSettings ? (
                  <p className="text-sm contact-subintro">
                    Loading clinic contact information...
                  </p>
                ) : (
                  <div className="space-y-4 text-sm">
                    {address && (
                      <div className="contact-info-row rounded-xl p-3.5">
                        <span className="block text-[11px] font-semibold uppercase tracking-wider contact-kicker">
                          Complete Address
                        </span>
                        <p className="font-medium mt-1 leading-relaxed">
                          {address}
                        </p>
                      </div>
                    )}

                    {(primaryPhone || secondaryPhone) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {primaryPhone && (
                          <div className="contact-info-row rounded-xl p-3.5">
                            <span className="block text-[11px] font-semibold uppercase tracking-wider contact-kicker">
                              Primary Phone
                            </span>
                            <a
                              href={formatTelHref(primaryPhone)}
                              className="font-semibold mt-1 inline-block hover:underline"
                            >
                              {primaryPhone}
                            </a>
                          </div>
                        )}

                        {secondaryPhone && (
                          <div className="contact-info-row rounded-xl p-3.5">
                            <span className="block text-[11px] font-semibold uppercase tracking-wider contact-kicker">
                              Secondary Phone
                            </span>
                            <a
                              href={formatTelHref(secondaryPhone)}
                              className="font-semibold mt-1 inline-block hover:underline"
                            >
                              {secondaryPhone}
                            </a>
                          </div>
                        )}
                      </div>
                    )}

                    {(email || whatsappNumber) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {email && (
                          <div className="contact-info-row rounded-xl p-3.5">
                            <span className="block text-[11px] font-semibold uppercase tracking-wider contact-kicker">
                              Email Address
                            </span>
                            <a
                              href={`mailto:${email}`}
                              className="font-semibold mt-1 inline-block hover:underline break-all"
                            >
                              {email}
                            </a>
                          </div>
                        )}

                        {whatsappNumber && (
                          <div className="contact-info-row rounded-xl p-3.5">
                            <span className="block text-[11px] font-semibold uppercase tracking-wider contact-kicker">
                              WhatsApp Number
                            </span>
                            <a
                              href={formatWaHref(whatsappNumber)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold mt-1 inline-block hover:underline"
                            >
                              {whatsappNumber}
                            </a>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 10.7 Social Media */}
                {(socialLinks.instagram ||
                  socialLinks.facebook ||
                  socialLinks.youtube) && (
                  <div className="pt-4 border-t contact-divider space-y-3">
                    <span className="block text-xs font-semibold uppercase tracking-wider contact-kicker">
                      Follow Us
                    </span>
                    <div className="flex flex-wrap gap-2.5">
                      {socialLinks.instagram && (
                        <a
                          href={socialLinks.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="contact-social-pill inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium"
                        >
                          Instagram
                        </a>
                      )}
                      {socialLinks.facebook && (
                        <a
                          href={socialLinks.facebook}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="contact-social-pill inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium"
                        >
                          Facebook
                        </a>
                      )}
                      {socialLinks.youtube && (
                        <a
                          href={socialLinks.youtube}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="contact-social-pill inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium"
                        >
                          YouTube
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 10.3 Opening Hours */}
            <div className="lg:col-span-7">
              <div className="contact-hours-card rounded-2xl sm:rounded-3xl p-6 sm:p-8 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="contact-kicker text-xs font-semibold uppercase tracking-wider">
                      Clinic Schedule
                    </span>
                    <h2 className="text-xl sm:text-2xl font-semibold mt-1">
                      Opening Hours
                    </h2>
                  </div>
                  {settings?.sterilizationBreak && (
                    <span className="contact-break-pill px-3 py-1 rounded-full text-xs font-medium self-start sm:self-auto">
                      Sterilization Break: {settings.sterilizationBreak}
                    </span>
                  )}
                </div>

                {loadingSettings ? (
                  <p className="text-sm contact-subintro">
                    Loading clinic hours...
                  </p>
                ) : openingHours.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b contact-divider text-xs uppercase tracking-wider contact-kicker">
                          <th className="py-3 pr-3 font-semibold">Day</th>
                          <th className="py-3 px-3 font-semibold">
                            Opening Hours
                          </th>
                          <th className="py-3 px-3 font-semibold">Break</th>
                          <th className="py-3 pl-3 font-semibold">
                            Availability
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {openingHours.map((row) => (
                          <tr
                            key={row.day}
                            className="border-b contact-divider last:border-b-0"
                          >
                            <td className="py-3 pr-3 font-semibold">
                              {row.day}
                            </td>
                            <td className="py-3 px-3">
                              {row.isClosed
                                ? "Closed"
                                : row.hours ||
                                  [row.open, row.close]
                                    .filter(Boolean)
                                    .join(" – ") ||
                                  "—"}
                            </td>
                            <td className="py-3 px-3 contact-subintro">
                              {row.breakTime || "—"}
                            </td>
                            <td className="py-3 pl-3 contact-subintro">
                              {row.note || "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm contact-subintro">
                    Clinic hours are updated directly from our reception desk.
                  </p>
                )}

                {(settings?.holidayNotice || settings?.temporaryClosure) && (
                  <div className="contact-notice-box rounded-2xl p-4 space-y-1.5 text-xs sm:text-sm">
                    {settings?.holidayNotice && (
                      <p>
                        <strong>Special Holiday Hours:</strong>{" "}
                        {settings.holidayNotice}
                      </p>
                    )}
                    {settings?.temporaryClosure && (
                      <p>
                        <strong>Temporary Closure Notice:</strong>{" "}
                        {settings.temporaryClosure}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== 10.4 Google Maps & 10.5 Contact Form ===== */}
      <section className="contact-map-form py-12 sm:py-16 lg:py-20">
        <div className="contact-container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* 10.4 Google Maps */}
            <div className="lg:col-span-6 space-y-5">
              <div className="contact-map-card rounded-2xl sm:rounded-3xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="contact-kicker text-xs font-semibold uppercase tracking-wider">
                      Clinic Location
                    </span>
                    <h2 className="text-xl sm:text-2xl font-semibold mt-0.5">
                      Find Us on Google Maps
                    </h2>
                  </div>

                  {settings?.mapUrl && (
                    <a
                      href={settings.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-btn contact-btn-primary px-4 py-2 rounded-full text-xs sm:text-sm font-semibold"
                    >
                      Get Directions &rarr;
                    </a>
                  )}
                </div>

                {settings?.mapEmbedUrl && (
                  <div className="contact-map-frame rounded-2xl overflow-hidden">
                    <iframe
                      title={`${clinicName} Location Map`}
                      src={settings.mapEmbedUrl}
                      className="w-full h-72 sm:h-80 border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                )}

                {(settings?.landmarks || settings?.parkingInfo) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                    {settings?.landmarks && (
                      <div className="contact-info-row rounded-xl p-3.5">
                        <strong className="block mb-1">Nearby Landmarks</strong>
                        <span className="contact-subintro">
                          {settings.landmarks}
                        </span>
                      </div>
                    )}
                    {settings?.parkingInfo && (
                      <div className="contact-info-row rounded-xl p-3.5">
                        <strong className="block mb-1">
                          Parking Information
                        </strong>
                        <span className="contact-subintro">
                          {settings.parkingInfo}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* 10.5 Contact Form */}
            <div className="lg:col-span-6">
              <form
                onSubmit={handleSubmit}
                className="contact-form-card rounded-2xl sm:rounded-3xl p-6 sm:p-8 space-y-5"
              >
                <div>
                  <span className="contact-kicker text-xs font-semibold uppercase tracking-wider">
                    Send a Message
                  </span>
                  <h2 className="text-xl sm:text-2xl font-semibold mt-1">
                    Contact Form
                  </h2>
                </div>

                {submitted && (
                  <div
                    className="contact-success-banner rounded-2xl p-4 text-sm leading-relaxed"
                    role="status"
                  >
                    <strong>Message received!</strong> Our front-desk team will
                    reply during clinic hours.
                    {primaryPhone && (
                      <>
                        {" "}
                        For urgent toothaches, please call{" "}
                        <a
                          href={formatTelHref(primaryPhone)}
                          className="underline font-semibold"
                        >
                          {primaryPhone}
                        </a>
                        .
                      </>
                    )}
                  </div>
                )}

                {submitError && (
                  <div
                    className="contact-notice-box rounded-2xl p-4 text-sm"
                    role="alert"
                  >
                    {submitError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="c-name"
                      className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
                    >
                      Name *
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="Your full name"
                      className="contact-input w-full rounded-xl px-4 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="c-phone"
                      className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
                    >
                      Phone
                    </label>
                    <input
                      id="c-phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      placeholder="+91 98XXX XXXXX"
                      className="contact-input w-full rounded-xl px-4 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="c-email"
                      className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
                    >
                      Email
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      placeholder="you@example.com"
                      className="contact-input w-full rounded-xl px-4 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="c-subject"
                      className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
                    >
                      Subject *
                    </label>
                    <input
                      id="c-subject"
                      type="text"
                      required
                      value={formData.subject}
                      onChange={(e) =>
                        setFormData({ ...formData, subject: e.target.value })
                      }
                      placeholder="e.g. Treatment inquiry, Parking"
                      className="contact-input w-full rounded-xl px-4 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="c-message"
                    className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
                  >
                    Message *
                  </label>
                  <textarea
                    id="c-message"
                    rows="4"
                    required
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    placeholder="How can our team assist you? (Provide phone or email so we can reply)"
                    className="contact-input w-full rounded-xl px-4 py-3 text-sm"
                  />
                </div>

                <label className="flex items-start gap-3 text-xs sm:text-sm contact-subintro cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={formData.consent}
                    onChange={(e) =>
                      setFormData({ ...formData, consent: e.target.checked })
                    }
                    className="mt-1 contact-checkbox"
                  />
                  <span>
                    I consent to {clinicName} contacting me via phone, WhatsApp,
                    or email to respond to this inquiry. *
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="contact-btn contact-btn-primary w-full py-3.5 px-6 rounded-full text-sm font-semibold disabled:opacity-60"
                >
                  {submitting ? "Sending Message..." : "Send Message"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ===== 10.6 Additional Information ===== */}
      {(visitorGuide.length > 0 || primaryPhone) && (
        <section
          className="contact-extra py-12 sm:py-16 lg:py-20"
          aria-labelledby="additional-info-heading"
        >
          <div className="contact-container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 space-y-2">
              <span className="contact-eyebrow inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide uppercase">
                <span className="contact-eyebrow-dot" aria-hidden="true" />
                Visitor Guide
              </span>
              <h2
                id="additional-info-heading"
                className="contact-section-heading font-semibold tracking-tight"
              >
                Additional Clinic Information
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {visitorGuide.map((item, idx) => (
                <article
                  key={item.title || idx}
                  className="contact-extra-card rounded-2xl p-5 space-y-2"
                >
                  <h3 className="text-base font-semibold">{item.title}</h3>
                  <p className="text-xs sm:text-sm leading-relaxed contact-subintro">
                    {item.description}
                  </p>
                </article>
              ))}

              {primaryPhone && (
                <article className="contact-extra-card contact-emergency-card rounded-2xl p-5 space-y-2 sm:col-span-2 lg:col-span-1">
                  <h3 className="text-base font-semibold">
                    Emergency Instructions
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed contact-intro">
                    For severe toothache, swelling, or knocked-out tooth, call{" "}
                    <a
                      href={formatTelHref(primaryPhone)}
                      className="underline font-semibold"
                    >
                      {primaryPhone}
                    </a>{" "}
                    immediately for priority urgent care.
                  </p>
                </article>
              )}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
