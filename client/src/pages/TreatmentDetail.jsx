import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./styles/treatmentDetail.css";
import { publicApi } from "../api/publicApi";

function normalizeTreatmentDetail(t) {
  if (!t) return null;

  const categoryName =
    typeof t.category === "object" && t.category !== null
      ? t.category.name || t.category.label || ""
      : t.category || "";

  const toList = (val) => (Array.isArray(val) ? val : []);

  const rawSteps = toList(t.stepByStep?.length ? t.stepByStep : t.procedureSteps);
  const stepByStep = rawSteps.map((s, idx) => ({
    step: s.step || String(idx + 1).padStart(2, "0"),
    title: s.title || s.name || `Step ${idx + 1}`,
    detail: s.detail || s.description || "",
  }));

  const rawFaqs = toList(t.faqs);
  const faqs = rawFaqs.map((f) => ({
    q: f.q || f.question || "",
    a: f.a || f.answer || "",
  }));

  const rawDentist = t.responsibleDentist || t.dentist || t.reviewedBy || null;
  const responsibleDentist =
    rawDentist && typeof rawDentist === "object"
      ? {
          slug: rawDentist.slug || "",
          name: rawDentist.name || "",
          designation: rawDentist.designation || rawDentist.role || "",
          qualifications: rawDentist.qualifications || "",
          registration:
            rawDentist.registration ||
            [rawDentist.registrationCouncil, rawDentist.registrationNumber]
              .filter(Boolean)
              .join(" · "),
          image:
            rawDentist.image?.url ||
            rawDentist.photoUrl ||
            (typeof rawDentist.image === "string" ? rawDentist.image : ""),
        }
      : null;

  const rawCases = toList(t.patientCases?.length ? t.patientCases : t.relatedCases);
  const patientCases = rawCases.map((c, idx) => ({
    caseId: c.caseId || `Case #${idx + 1}`,
    title: c.title || "",
    summary: c.summary || c.description || "",
  }));

  const rawRelated = toList(t.relatedTreatments);
  const relatedList = rawRelated
    .filter((rel) => rel && typeof rel === "object" && (rel.name || rel.title))
    .map((rel) => ({
      slug: rel.slug,
      name: rel.name || rel.title,
      category:
        typeof rel.category === "object" && rel.category !== null
          ? rel.category.name || ""
          : rel.category || categoryName,
      image: rel.image?.url || (typeof rel.image === "string" ? rel.image : ""),
    }));

  return {
    slug: t.slug,
    name: t.name || t.title || "",
    category: categoryName,
    image: t.image?.url || (typeof t.image === "string" ? t.image : ""),
    heroSummary: t.heroSummary || t.shortDescription || t.description || "",
    whatIsIt: t.whatIsIt || t.overview || "",
    howItWorks: t.howItWorks || "",
    whoNeedsIt: toList(t.whoNeedsIt),
    symptoms: toList(t.symptoms),
    causes: toList(t.causes),
    benefits: toList(t.benefits),
    stepByStep,
    consultationDiagnosis: t.consultationDiagnosis || "",
    duringTreatment: t.duringTreatment || "",
    preparation: toList(t.preparation),
    recoveryAftercare: toList(
      t.recoveryAftercare?.length ? t.recoveryAftercare : t.recoveryGuidelines
    ),
    risksLimitations: toList(t.risksLimitations),
    timeline: t.timeline || t.durationText || "",
    costFactors: toList(t.costFactors),
    faqs,
    responsibleDentist,
    patientCases,
    relatedList,
  };
}

export default function TreatmentDetail() {
  const { slug } = useParams();
  const [treatment, setTreatment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setOpenFaqIdx(0);

    publicApi
      .getTreatmentBySlug(slug)
      .then((res) => {
        if (!active) return;
        const raw = res?.data?.treatment || res?.treatment || res?.data || null;
        setTreatment(normalizeTreatmentDetail(raw));
      })
      .catch((err) => {
        if (active) {
          setError(err?.message || "The treatment page you requested could not be located.");
          setTreatment(null);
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
      <main className="td-page min-h-screen py-20 px-4">
        <div className="mx-auto max-w-2xl td-not-found rounded-3xl p-8 text-center">
          <p className="text-sm sm:text-base td-subintro">
            Loading treatment guide...
          </p>
        </div>
      </main>
    );
  }

  if (error || !treatment) {
    return (
      <main className="td-page min-h-screen py-20 px-4">
        <div className="mx-auto max-w-2xl td-not-found rounded-3xl p-8 text-center space-y-4">
          <h1 className="text-2xl sm:text-3xl font-semibold">
            Treatment not found
          </h1>
          <p className="text-sm sm:text-base td-subintro">
            {error || "The treatment page you requested could not be located."}
          </p>
          <a
            href="/treatments"
            className="td-btn td-btn-primary inline-flex items-center justify-center px-6 py-3 rounded-full text-sm font-semibold"
          >
            &larr; Browse All Treatments
          </a>
        </div>
      </main>
    );
  }

  const { responsibleDentist, relatedList } = treatment;

  return (
    <main className="td-page min-h-screen">
      {/* ===== 1. Treatment Hero ===== */}
      <section className="td-hero relative overflow-hidden py-10 sm:py-14 lg:py-20">
        <div className="td-container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="mb-6 sm:mb-8" aria-label="Breadcrumb">
            <a
              href="/treatments"
              className="td-back-link inline-flex items-center gap-2 text-xs sm:text-sm font-medium px-3.5 py-1.5 rounded-full"
            >
              &larr; Back to All Treatments
            </a>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              {treatment.category && (
                <span className="td-eyebrow inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium tracking-wide uppercase">
                  <span className="td-eyebrow-dot" aria-hidden="true" />
                  {treatment.category}
                </span>
              )}

              <h1 className="td-hero-title font-semibold tracking-tight">
                {treatment.name}
              </h1>

              {treatment.heroSummary && (
                <p className="td-intro text-base sm:text-lg leading-relaxed max-w-xl">
                  {treatment.heroSummary}
                </p>
              )}

              {/* Medical Review Notice */}
              <div className="td-review-note rounded-2xl p-4 text-xs sm:text-sm leading-relaxed">
                <strong>Clinical Review Note:</strong> Information below is
                reviewed by a qualified DCI-registered dentist for patient
                education. Outcomes, suitability, and timelines vary per
                individual and cannot be guaranteed.
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={`/book-appointment?treatment=${treatment.slug}`}
                  className="td-btn td-btn-primary inline-flex items-center justify-center px-6 py-3.5 rounded-full text-sm font-semibold"
                >
                  Book Consultation
                </a>
                {treatment.faqs.length > 0 && (
                  <a
                    href="#treatment-faqs"
                    className="td-btn td-btn-secondary inline-flex items-center justify-center px-5 py-3.5 rounded-full text-sm font-medium"
                  >
                    Read FAQs
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              {treatment.image && (
                <figure className="td-hero-media relative rounded-2xl sm:rounded-3xl overflow-hidden">
                  <img
                    src={treatment.image}
                    alt={treatment.name}
                    className="td-hero-img w-full h-full object-cover"
                  />
                </figure>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ===== Main Clinical Guide ===== */}
      <section className="td-body py-12 sm:py-16 lg:py-20">
        <div className="td-container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
          {/* 2. What is this treatment? & 7. How the procedure works */}
          {(treatment.whatIsIt || treatment.howItWorks) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {treatment.whatIsIt && (
                <article className="td-card rounded-2xl sm:rounded-3xl p-6 sm:p-8 space-y-3">
                  <span className="td-kicker text-xs font-semibold uppercase tracking-wider">
                    Overview
                  </span>
                  <h2 className="text-xl sm:text-2xl font-semibold">
                    What is {treatment.name}?
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed td-intro">
                    {treatment.whatIsIt}
                  </p>
                </article>
              )}

              {treatment.howItWorks && (
                <article className="td-card td-card-soft rounded-2xl sm:rounded-3xl p-6 sm:p-8 space-y-3">
                  <span className="td-kicker text-xs font-semibold uppercase tracking-wider">
                    Clinical Approach
                  </span>
                  <h2 className="text-xl sm:text-2xl font-semibold">
                    How the Procedure Works
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed td-intro">
                    {treatment.howItWorks}
                  </p>
                </article>
              )}
            </div>
          )}

          {/* 3. Who may need it? | 4. Common symptoms | 5. Causes | 6. Benefits */}
          {(treatment.whoNeedsIt.length > 0 ||
            treatment.symptoms.length > 0 ||
            treatment.causes.length > 0 ||
            treatment.benefits.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {treatment.whoNeedsIt.length > 0 && (
                <article className="td-card rounded-2xl sm:rounded-3xl p-6 sm:p-7 space-y-3">
                  <h2 className="text-lg sm:text-xl font-semibold">
                    Who May Need It?
                  </h2>
                  <ul className="space-y-2.5">
                    {treatment.whoNeedsIt.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm td-intro">
                        <span className="td-dot mt-1.5 shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              )}

              {treatment.symptoms.length > 0 && (
                <article className="td-card rounded-2xl sm:rounded-3xl p-6 sm:p-7 space-y-3">
                  <h2 className="text-lg sm:text-xl font-semibold">
                    Common Symptoms &amp; Consultation Triggers
                  </h2>
                  <ul className="space-y-2.5">
                    {treatment.symptoms.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm td-intro">
                        <span className="td-dot mt-1.5 shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              )}

              {treatment.causes.length > 0 && (
                <article className="td-card rounded-2xl sm:rounded-3xl p-6 sm:p-7 space-y-3">
                  <h2 className="text-lg sm:text-xl font-semibold">
                    Causes &amp; Underlying Dental Problems
                  </h2>
                  <ul className="space-y-2.5">
                    {treatment.causes.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm td-intro">
                        <span className="td-dot mt-1.5 shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              )}

              {treatment.benefits.length > 0 && (
                <article className="td-card td-card-soft rounded-2xl sm:rounded-3xl p-6 sm:p-7 space-y-3">
                  <h2 className="text-lg sm:text-xl font-semibold">
                    Treatment Benefits
                  </h2>
                  <ul className="space-y-2.5">
                    {treatment.benefits.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm td-intro">
                        <span className="td-dot mt-1.5 shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              )}
            </div>
          )}

          {/* 8. Step-by-step treatment process */}
          {treatment.stepByStep.length > 0 && (
            <article className="td-card rounded-2xl sm:rounded-3xl p-6 sm:p-8 space-y-6">
              <div>
                <span className="td-kicker text-xs font-semibold uppercase tracking-wider">
                  Care Pathway
                </span>
                <h2 className="text-xl sm:text-2xl font-semibold mt-1">
                  Step-by-Step Treatment Process
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {treatment.stepByStep.map((s) => (
                  <div key={s.step} className="td-step-box rounded-2xl p-5 space-y-2">
                    <span className="td-step-pill inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold">
                      Step {s.step}
                    </span>
                    <h3 className="text-base font-semibold">{s.title}</h3>
                    <p className="text-xs sm:text-sm leading-relaxed td-subintro">
                      {s.detail}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          )}

          {/* 9. Consultation & Diagnosis | 10. Preparation | 11. During Treatment | 12. Recovery */}
          {(treatment.consultationDiagnosis ||
            treatment.duringTreatment ||
            treatment.preparation.length > 0 ||
            treatment.recoveryAftercare.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {treatment.consultationDiagnosis && (
                <article className="td-card rounded-2xl sm:rounded-3xl p-6 sm:p-7 space-y-3">
                  <h2 className="text-lg sm:text-xl font-semibold">
                    Consultation &amp; Diagnosis
                  </h2>
                  <p className="text-sm leading-relaxed td-intro">
                    {treatment.consultationDiagnosis}
                  </p>
                </article>
              )}

              {treatment.duringTreatment && (
                <article className="td-card rounded-2xl sm:rounded-3xl p-6 sm:p-7 space-y-3">
                  <h2 className="text-lg sm:text-xl font-semibold">
                    What Happens During Treatment?
                  </h2>
                  <p className="text-sm leading-relaxed td-intro">
                    {treatment.duringTreatment}
                  </p>
                </article>
              )}

              {treatment.preparation.length > 0 && (
                <article className="td-card rounded-2xl sm:rounded-3xl p-6 sm:p-7 space-y-3">
                  <h2 className="text-lg sm:text-xl font-semibold">
                    Preparation Before Treatment
                  </h2>
                  <ul className="space-y-2">
                    {treatment.preparation.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm td-intro">
                        <span className="td-dot mt-1.5 shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              )}

              {treatment.recoveryAftercare.length > 0 && (
                <article className="td-card rounded-2xl sm:rounded-3xl p-6 sm:p-7 space-y-3">
                  <h2 className="text-lg sm:text-xl font-semibold">
                    Recovery &amp; Aftercare
                  </h2>
                  <ul className="space-y-2">
                    {treatment.recoveryAftercare.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm td-intro">
                        <span className="td-dot mt-1.5 shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              )}
            </div>
          )}

          {/* 13. Risks & Limitations | 14. Expected Timeline | 15. Cost Factors */}
          {(treatment.risksLimitations.length > 0 ||
            treatment.timeline ||
            treatment.costFactors.length > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {treatment.risksLimitations.length > 0 && (
                <article className="td-card rounded-2xl sm:rounded-3xl p-6 space-y-3">
                  <h2 className="text-lg sm:text-xl font-semibold">
                    Potential Risks &amp; Limitations
                  </h2>
                  <ul className="space-y-2">
                    {treatment.risksLimitations.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm td-intro">
                        <span className="td-dot mt-1.5 shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              )}

              {treatment.timeline && (
                <article className="td-card td-card-soft rounded-2xl sm:rounded-3xl p-6 space-y-3">
                  <h2 className="text-lg sm:text-xl font-semibold">
                    Expected Treatment Timeline
                  </h2>
                  <p className="text-sm leading-relaxed td-intro">
                    {treatment.timeline}
                  </p>
                  <p className="text-xs td-subintro pt-1">
                    *Timelines are general clinical estimates and vary based on
                    individual diagnosis and healing.
                  </p>
                </article>
              )}

              {treatment.costFactors.length > 0 && (
                <article className="td-card rounded-2xl sm:rounded-3xl p-6 space-y-3">
                  <h2 className="text-lg sm:text-xl font-semibold">
                    Factors Affecting Treatment Cost
                  </h2>
                  <ul className="space-y-2">
                    {treatment.costFactors.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm td-intro">
                        <span className="td-dot mt-1.5 shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              )}
            </div>
          )}

          {/* 16. Frequently Asked Questions */}
          {treatment.faqs.length > 0 && (
            <article
              id="treatment-faqs"
              className="td-card rounded-2xl sm:rounded-3xl p-6 sm:p-8 space-y-5"
            >
              <div>
                <span className="td-kicker text-xs font-semibold uppercase tracking-wider">
                  Patient Questions
                </span>
                <h2 className="text-xl sm:text-2xl font-semibold mt-1">
                  Frequently Asked Questions
                </h2>
              </div>

              <div className="space-y-3">
                {treatment.faqs.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={faq.q} className="td-faq-item rounded-2xl overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                        aria-expanded={isOpen}
                        className="td-faq-btn w-full text-left px-5 py-4 flex items-center justify-between gap-4 font-semibold text-sm sm:text-base"
                      >
                        <span>{faq.q}</span>
                        <span aria-hidden="true">{isOpen ? "−" : "+"}</span>
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 text-sm leading-relaxed td-subintro">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </article>
          )}

          {/* 17. Dentist Responsible & 19. Relevant Patient Cases (with consent) */}
          {(responsibleDentist || treatment.patientCases.length > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {responsibleDentist && (
                <article className="lg:col-span-5 td-card td-card-soft rounded-2xl sm:rounded-3xl p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-4">
                    <span className="td-kicker text-xs font-semibold uppercase tracking-wider">
                      Clinician Responsible
                    </span>

                    <div className="flex items-center gap-4">
                      {responsibleDentist.image && (
                        <img
                          src={responsibleDentist.image}
                          alt={responsibleDentist.name}
                          className="td-dentist-avatar rounded-2xl object-cover object-top shrink-0"
                        />
                      )}
                      <div>
                        <h2 className="text-lg sm:text-xl font-semibold">
                          {responsibleDentist.name}
                        </h2>
                        {responsibleDentist.designation && (
                          <p className="text-xs sm:text-sm td-subintro">
                            {responsibleDentist.designation}
                          </p>
                        )}
                        {responsibleDentist.qualifications && (
                          <p className="text-xs td-subintro mt-1">
                            {responsibleDentist.qualifications}
                          </p>
                        )}
                        {responsibleDentist.registration && (
                          <p className="text-[11px] td-subintro mt-0.5">
                            {responsibleDentist.registration}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {responsibleDentist.slug && (
                      <a
                        href={`/dentists/${responsibleDentist.slug}`}
                        className="td-btn td-btn-secondary flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium text-center"
                      >
                        View Profile
                      </a>
                    )}
                    <a
                      href={
                        responsibleDentist.slug
                          ? `/book-appointment?dentist=${responsibleDentist.slug}&treatment=${treatment.slug}`
                          : `/book-appointment?treatment=${treatment.slug}`
                      }
                      className="td-btn td-btn-primary flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-center"
                    >
                      Book with Dentist
                    </a>
                  </div>
                </article>
              )}

              {treatment.patientCases.length > 0 && (
                <article
                  className={`${
                    responsibleDentist ? "lg:col-span-7" : "lg:col-span-12"
                  } td-card rounded-2xl sm:rounded-3xl p-6 sm:p-7 space-y-4`}
                >
                  <div>
                    <span className="td-kicker text-xs font-semibold uppercase tracking-wider">
                      Clinical Examples (Shared With Informed Patient Consent)
                    </span>
                    <h2 className="text-xl font-semibold mt-1">
                      Relevant Patient Cases
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {treatment.patientCases.map((c) => (
                      <div key={c.caseId} className="td-case-box rounded-2xl p-4 sm:p-5 space-y-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider td-kicker">
                          {c.caseId}
                        </span>
                        <h3 className="text-sm sm:text-base font-semibold">
                          {c.title}
                        </h3>
                        <p className="text-xs sm:text-sm leading-relaxed td-subintro">
                          {c.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </article>
              )}
            </div>
          )}

          {/* 18. Related Treatments */}
          {relatedList.length > 0 && (
            <div className="space-y-5 pt-2">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl sm:text-2xl font-semibold">
                  Related Treatments
                </h2>
                <a
                  href="/treatments"
                  className="td-btn td-btn-secondary px-4 py-2 rounded-full text-xs sm:text-sm font-medium"
                >
                  All Treatments &rarr;
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {relatedList.map((rel) => (
                  <article
                    key={rel.slug}
                    className="td-related-card rounded-2xl overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {rel.image && (
                        <div className="td-related-media overflow-hidden">
                          <img
                            src={rel.image}
                            alt={rel.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>
                      )}
                      <div className="p-5">
                        {rel.category && (
                          <span className="text-[11px] font-semibold uppercase tracking-wider td-kicker">
                            {rel.category}
                          </span>
                        )}
                        <h3 className="text-lg font-semibold mt-1">{rel.name}</h3>
                      </div>
                    </div>
                    <div className="px-5 pb-5">
                      <a
                        href={`/treatments/${rel.slug}`}
                        className="td-btn td-btn-secondary w-full inline-flex items-center justify-center px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium"
                      >
                        Learn More &rarr;
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* 20. Book Consultation CTA */}
          <div className="td-cta-banner rounded-2xl sm:rounded-3xl p-6 sm:p-10 lg:p-12">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-2xl space-y-2.5">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                  Considering {treatment.name}?
                </h2>
                <p className="text-sm sm:text-base td-intro leading-relaxed">
                  Schedule an in-person clinical consultation for an accurate
                  diagnosis, personalized timeline, and written treatment plan.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <a
                  href={`/book-appointment?treatment=${treatment.slug}`}
                  className="td-btn td-btn-primary inline-flex items-center justify-center px-6 py-3.5 rounded-full text-sm font-semibold text-center"
                >
                  Book Consultation
                </a>
                <a
                  href="/contact"
                  className="td-btn td-btn-secondary inline-flex items-center justify-center px-6 py-3.5 rounded-full text-sm font-medium text-center"
                >
                  Contact Clinic
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
