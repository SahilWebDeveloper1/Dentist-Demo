import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./styles/dentistProfile.css";
import { publicApi } from "../api/publicApi";

function normalizeDentistProfile(d) {
  if (!d) return null;

  const specializations = Array.isArray(d.specializations) ? d.specializations : [];
  const experience =
    d.experience ||
    (typeof d.experienceYears === "number" ? `${d.experienceYears}+ Years` : "Experienced");

  const registration =
    d.registration ||
    d.credentials?.registration ||
    [d.registrationCouncil, d.registrationNumber].filter(Boolean).join(" · ") ||
    "DCI Registered · Active";

  const availability = Array.isArray(d.availability)
    ? d.availability.map((slot) => ({
        day: slot.day,
        hours: slot.hours || slot.mode || "Available",
      }))
    : [];

  const toArray = (val) => {
    if (Array.isArray(val)) return val;
    if (typeof val === "string" && val.trim()) {
      return val.split(",").map((s) => s.trim()).filter(Boolean);
    }
    return [];
  };

  return {
    slug: d.slug,
    name: d.name,
    title: d.title || d.designation || d.role || "Dental Specialist",
    qualifications: d.qualifications || d.credentials?.education || "",
    specializations,
    registration,
    experience,
    image: d.image?.url || d.photoUrl || (typeof d.image === "string" ? d.image : ""),
    biography: d.biography || d.bio || "",
    journey: d.journey || "",
    clinicalInterests: toArray(d.clinicalInterests),
    treatmentsProvided: toArray(d.treatmentsProvided),
    languages: toArray(d.languages),
    memberships: toArray(d.memberships || d.credentials?.memberships),
    awardsAndCerts: toArray(d.awardsAndCerts || d.credentials?.awards),
    availability,
  };
}

const DentistProfile = () => {
  const { slug } = useParams();
  const [dentist, setDentist] = useState(null);
  const [relatedDentists, setRelatedDentists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    Promise.all([
      publicApi.getDentistBySlug(slug),
      publicApi.getDentists().catch(() => null),
    ])
      .then(([profileRes, listRes]) => {
        if (!active) return;

        const rawProfile =
          profileRes?.data?.dentist || profileRes?.dentist || profileRes?.data || null;
        const normalized = normalizeDentistProfile(rawProfile);
        setDentist(normalized);

        const rawRelated =
          profileRes?.data?.relatedDentists ||
          listRes?.data?.dentists ||
          listRes?.dentists ||
          listRes?.data ||
          [];

        const related = Array.isArray(rawRelated)
          ? rawRelated
              .map(normalizeDentistProfile)
              .filter((item) => item && item.slug !== slug)
              .slice(0, 3)
          : [];
        setRelatedDentists(related);
      })
      .catch((err) => {
        if (active) {
          setError(err?.message || "Dentist profile not found.");
          setDentist(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="profile-page min-h-screen py-20 px-4">
        <div className="mx-auto max-w-2xl profile-not-found rounded-3xl p-8 text-center">
          <p className="text-sm sm:text-base profile-subintro">
            Loading clinician profile...
          </p>
        </div>
      </main>
    );
  }

  if (error || !dentist) {
    return (
      <main className="profile-page min-h-screen py-20 px-4">
        <div className="mx-auto max-w-2xl profile-not-found rounded-3xl p-8 text-center space-y-4">
          <h1 className="text-2xl sm:text-3xl font-semibold">
            Dentist profile not found
          </h1>
          <p className="text-sm sm:text-base profile-subintro">
            {error ||
              "The clinician profile you are looking for may have moved or is no longer listed."}
          </p>
          <a
            href="/dentists"
            className="profile-btn profile-btn-primary inline-flex items-center justify-center px-6 py-3 rounded-full text-sm font-semibold"
          >
            &larr; Back to All Dentists
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="profile-page min-h-screen">
      {/* ===== Top Breadcrumb & Hero Card ===== */}
      <section
        className="profile-hero relative overflow-hidden py-10 sm:py-14 lg:py-20"
        aria-labelledby="profile-name-heading"
      >
        <div className="profile-container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="mb-6 sm:mb-8" aria-label="Breadcrumb">
            <a
              href="/dentists"
              className="profile-back-link inline-flex items-center gap-2 text-xs sm:text-sm font-medium px-3.5 py-1.5 rounded-full"
            >
              &larr; Back to Our Dental Professionals
            </a>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left: Full Profile Photograph */}
            <div className="lg:col-span-5">
              <div className="profile-frame-wrap relative">
                <figure className="profile-media relative rounded-2xl sm:rounded-3xl overflow-hidden">
                  {dentist.image ? (
                    <img
                      src={dentist.image}
                      alt={`${dentist.name}, ${dentist.title}`}
                      className="profile-img w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full min-h-80 flex items-center justify-center text-4xl font-semibold">
                      {dentist.name?.charAt(0) || "D"}
                    </div>
                  )}
                  <figcaption className="profile-photo-badge px-4 py-2.5 rounded-xl flex items-center justify-between gap-3">
                    <span className="text-xs sm:text-sm font-semibold">
                      {dentist.experience} Experience
                    </span>
                    <span className="profile-verified-tag text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                      DCI Verified
                    </span>
                  </figcaption>
                </figure>
              </div>
            </div>

            {/* Right: Core Identity, Qualifications, Registration & CTAs */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3">
                {dentist.specializations.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {dentist.specializations.map((spec) => (
                      <span
                        key={spec}
                        className="profile-spec-pill px-3 py-1 rounded-full text-xs font-semibold"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                )}

                <h1
                  id="profile-name-heading"
                  className="profile-name-heading font-semibold tracking-tight"
                >
                  {dentist.name}
                </h1>

                <p className="text-base sm:text-lg font-medium profile-title-line">
                  {dentist.title}
                </p>
              </div>

              {/* Qualifications, Registration & Languages Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="profile-info-card rounded-2xl p-4 sm:p-5">
                  <span className="profile-kicker text-[11px] font-semibold uppercase tracking-wider">
                    Qualifications
                  </span>
                  <p className="text-sm font-medium mt-1.5 leading-relaxed">
                    {dentist.qualifications || "—"}
                  </p>
                </div>

                <div className="profile-info-card rounded-2xl p-4 sm:p-5">
                  <span className="profile-kicker text-[11px] font-semibold uppercase tracking-wider">
                    Dental Registration
                  </span>
                  <p className="text-sm font-medium mt-1.5 leading-relaxed">
                    {dentist.registration}
                  </p>
                </div>

                <div className="profile-info-card rounded-2xl p-4 sm:p-5">
                  <span className="profile-kicker text-[11px] font-semibold uppercase tracking-wider">
                    Years of Experience
                  </span>
                  <p className="text-sm font-medium mt-1.5">
                    {dentist.experience} in Clinical Practice
                  </p>
                </div>

                <div className="profile-info-card rounded-2xl p-4 sm:p-5">
                  <span className="profile-kicker text-[11px] font-semibold uppercase tracking-wider">
                    Languages Spoken
                  </span>
                  <p className="text-sm font-medium mt-1.5">
                    {dentist.languages.length > 0
                      ? dentist.languages.join(" · ")
                      : "English · Hindi"}
                  </p>
                </div>
              </div>

              {/* Biography */}
              {dentist.biography && (
                <div className="profile-bio-box rounded-2xl p-5 sm:p-6 space-y-2">
                  <h2 className="text-xs font-semibold uppercase tracking-wider profile-kicker">
                    Biography
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed profile-intro">
                    {dentist.biography}
                  </p>
                </div>
              )}

              {/* Book Appointment CTA */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={`/book-appointment?dentist=${dentist.slug}`}
                  className="profile-btn profile-btn-primary inline-flex items-center justify-center px-6 py-3.5 rounded-full text-sm font-semibold"
                >
                  Book Appointment with {dentist.name}
                </a>
                <a
                  href="/dentists"
                  className="profile-btn profile-btn-secondary inline-flex items-center justify-center px-5 py-3.5 rounded-full text-sm font-medium"
                >
                  View All Dentists
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Detailed Clinical Profile Grid ===== */}
      <section className="profile-details py-12 sm:py-16 lg:py-20">
        <div className="profile-container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
          {/* Professional Journey */}
          {dentist.journey && (
            <article className="profile-section-card rounded-2xl sm:rounded-3xl p-6 sm:p-8 space-y-3">
              <span className="profile-kicker text-xs font-semibold uppercase tracking-wider">
                Professional Journey
              </span>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">
                Academic Training &amp; Clinical Background
              </h2>
              <p className="text-sm sm:text-base leading-relaxed profile-intro max-w-4xl">
                {dentist.journey}
              </p>
            </article>
          )}

          {/* Areas of Clinical Interest & Treatments Provided */}
          {(dentist.clinicalInterests.length > 0 ||
            dentist.treatmentsProvided.length > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
              {dentist.clinicalInterests.length > 0 && (
                <article className="profile-section-card rounded-2xl sm:rounded-3xl p-6 sm:p-8 space-y-4">
                  <div>
                    <span className="profile-kicker text-xs font-semibold uppercase tracking-wider">
                      Focus Areas
                    </span>
                    <h2 className="text-xl sm:text-2xl font-semibold tracking-tight mt-1">
                      Areas of Clinical Interest
                    </h2>
                  </div>

                  <ul className="space-y-3">
                    {dentist.clinicalInterests.map((interest) => (
                      <li
                        key={interest}
                        className="profile-list-item rounded-xl px-4 py-3 flex items-center gap-3 text-sm font-medium"
                      >
                        <span className="profile-dot shrink-0" aria-hidden="true" />
                        <span>{interest}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              )}

              {dentist.treatmentsProvided.length > 0 && (
                <article className="profile-section-card rounded-2xl sm:rounded-3xl p-6 sm:p-8 space-y-4">
                  <div>
                    <span className="profile-kicker text-xs font-semibold uppercase tracking-wider">
                      Procedures
                    </span>
                    <h2 className="text-xl sm:text-2xl font-semibold tracking-tight mt-1">
                      Treatments Provided
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {dentist.treatmentsProvided.map((treatment) => (
                      <div
                        key={treatment}
                        className="profile-list-item rounded-xl px-3.5 py-3 flex items-start gap-2.5 text-xs sm:text-sm font-medium"
                      >
                        <span className="profile-dot mt-1.5 shrink-0" aria-hidden="true" />
                        <span>{treatment}</span>
                      </div>
                    ))}
                  </div>
                </article>
              )}
            </div>
          )}

          {/* Memberships, Awards & Clinic Availability */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {dentist.memberships.length > 0 && (
              <article className="profile-section-card rounded-2xl sm:rounded-3xl p-6 space-y-4">
                <div>
                  <span className="profile-kicker text-xs font-semibold uppercase tracking-wider">
                    Affiliations
                  </span>
                  <h2 className="text-lg sm:text-xl font-semibold mt-1">
                    Professional Memberships
                  </h2>
                </div>
                <ul className="space-y-2.5">
                  {dentist.memberships.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-relaxed profile-intro"
                    >
                      <span className="profile-dot mt-2 shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            )}

            {dentist.awardsAndCerts.length > 0 && (
              <article className="profile-section-card rounded-2xl sm:rounded-3xl p-6 space-y-4">
                <div>
                  <span className="profile-kicker text-xs font-semibold uppercase tracking-wider">
                    Recognition
                  </span>
                  <h2 className="text-lg sm:text-xl font-semibold mt-1">
                    Awards &amp; Certifications
                  </h2>
                </div>
                <ul className="space-y-2.5">
                  {dentist.awardsAndCerts.map((award) => (
                    <li
                      key={award}
                      className="flex items-start gap-2.5 text-sm leading-relaxed profile-intro"
                    >
                      <span className="profile-dot mt-2 shrink-0" aria-hidden="true" />
                      <span>{award}</span>
                    </li>
                  ))}
                </ul>
              </article>
            )}

            {dentist.availability.length > 0 && (
              <article className="profile-availability-card rounded-2xl sm:rounded-3xl p-6 flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <div>
                    <span className="profile-kicker text-xs font-semibold uppercase tracking-wider">
                      Schedule
                    </span>
                    <h2 className="text-lg sm:text-xl font-semibold mt-1">
                      Clinic Availability
                    </h2>
                  </div>

                  <div className="space-y-2.5">
                    {dentist.availability.map((slot) => (
                      <div
                        key={slot.day}
                        className="profile-slot-row rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm"
                      >
                        <span className="font-semibold">{slot.day}</span>
                        <span className="profile-subintro">{slot.hours}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <a
                  href={`/book-appointment?dentist=${dentist.slug}`}
                  className="profile-btn profile-btn-primary w-full inline-flex items-center justify-center px-5 py-3 rounded-full text-sm font-semibold text-center"
                >
                  Book Appointment
                </a>
              </article>
            )}
          </div>
        </div>
      </section>

      {/* ===== Related Dentists ===== */}
      {relatedDentists.length > 0 && (
        <section
          className="profile-related py-12 sm:py-16 lg:py-20"
          aria-labelledby="related-dentists-heading"
        >
          <div className="profile-container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
              <div>
                <span className="profile-kicker text-xs font-semibold uppercase tracking-wider">
                  Our Clinical Team
                </span>
                <h2
                  id="related-dentists-heading"
                  className="text-2xl sm:text-3xl font-semibold tracking-tight mt-1"
                >
                  Related Dentists
                </h2>
              </div>

              <a
                href="/dentists"
                className="profile-btn profile-btn-secondary self-start sm:self-auto px-4 py-2 rounded-full text-xs sm:text-sm font-medium"
              >
                View Full Team &rarr;
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {relatedDentists.map((rel) => (
                <article
                  key={rel.slug}
                  className="related-card rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="related-photo-wrap relative overflow-hidden">
                      {rel.image ? (
                        <img
                          src={rel.image}
                          alt={`${rel.name}, ${rel.title}`}
                          className="related-photo w-full h-full object-cover object-top"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full min-h-48 flex items-center justify-center text-2xl font-semibold">
                          {rel.name?.charAt(0) || "D"}
                        </div>
                      )}
                      <span className="related-exp-tag px-2.5 py-1 rounded-full text-[11px] font-semibold">
                        {rel.experience}
                      </span>
                    </div>

                    <div className="p-5 space-y-2">
                      <h3 className="text-lg font-semibold">{rel.name}</h3>
                      <p className="text-xs sm:text-sm profile-subintro">
                        {rel.title}
                      </p>
                      <p className="text-xs profile-subintro line-clamp-2 pt-1">
                        {rel.qualifications}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 flex items-center gap-2.5">
                    <a
                      href={`/dentists/${rel.slug}`}
                      className="profile-btn profile-btn-secondary flex-1 inline-flex items-center justify-center px-3.5 py-2 rounded-full text-xs font-medium text-center"
                    >
                      View Profile
                    </a>
                    <a
                      href={`/book-appointment?dentist=${rel.slug}`}
                      className="profile-btn profile-btn-primary flex-1 inline-flex items-center justify-center px-3.5 py-2 rounded-full text-xs font-semibold text-center"
                    >
                      Book
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
};

export default DentistProfile;