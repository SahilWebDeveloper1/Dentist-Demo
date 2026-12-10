import React, { useEffect, useMemo, useState } from "react";
import "./styles/smileGallery.css";
import { publicApi } from "../api/publicApi";

function normalizeCase(c) {
  const details = c.caseDetails || c.details || {};
  return {
    id: c.caseCode || c.caseId || (c._id ? String(c._id).slice(-6).toUpperCase() : ""),
    category: c.treatmentCategory || c.category || "Dental Care",
    treatmentName: c.treatmentName || c.title || "",
    duration: c.duration || "",
    brief: c.brief || c.summary || "",
    beforeImg: c.beforeImage?.url || c.beforeImg || "",
    afterImg: c.afterImage?.url || c.afterImg || "",
    details: {
      patientConcern: details.patientConcern || "—",
      initialCondition: details.initialCondition || "—",
      dentistAssessment: details.dentistAssessment || "—",
      treatmentPerformed: details.treatmentPerformed || "—",
      treatmentStages: Array.isArray(details.treatmentStages)
        ? details.treatmentStages
        : [],
      finalOutcome: details.finalOutcome || "—",
      aftercare: details.aftercare || "—",
      consentDisclaimer:
        details.consentDisclaimer ||
        "Displayed with written patient consent. Individual results vary.",
    },
  };
}

export default function SmileGallery() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("All Cases");
  const [activeCase, setActiveCase] = useState(null);
  const [sliderPos, setSliderPos] = useState(50);

  const fetchGallery = () => {
    setLoading(true);
    setError("");
    publicApi
      .getGalleryCases()
      .then((res) => {
        const rawList = res?.data?.cases || res?.cases || res?.data || [];
        setCases(Array.isArray(rawList) ? rawList.map(normalizeCase) : []);
      })
      .catch((err) => {
        setError(err?.message || "Unable to load Smile Gallery cases right now.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  const galleryFilters = useMemo(() => {
    const set = new Set(cases.map((c) => c.category).filter(Boolean));
    return ["All Cases", ...Array.from(set)];
  }, [cases]);

  const filteredCases = useMemo(() => {
    if (selectedFilter === "All Cases") return cases;
    return cases.filter((item) => item.category === selectedFilter);
  }, [cases, selectedFilter]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setActiveCase(null);
    };
    if (activeCase) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeCase]);

  const openCaseModal = (caseItem) => {
    setSliderPos(50);
    setActiveCase(caseItem);
  };

  return (
    <main className="gallery-page min-h-screen">
      {/* ===== 7.1 Gallery Hero ===== */}
      <section
        className="gallery-hero relative overflow-hidden py-12 sm:py-16 lg:py-20"
        aria-labelledby="smile-gallery-heading"
      >
        <div className="gallery-container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4 sm:space-y-5">
            <span className="gallery-eyebrow inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium tracking-wide uppercase">
              <span className="gallery-eyebrow-dot" aria-hidden="true" />
              Clinical Documentation
            </span>

            <h1
              id="smile-gallery-heading"
              className="gallery-hero-title font-semibold tracking-tight"
            >
              Smile Gallery
            </h1>

            <p className="gallery-intro text-base sm:text-lg leading-relaxed">
              Explore documented clinical cases from our practice—highlighting
              conservative, natural-looking improvements in comfort, alignment,
              and oral health.
            </p>

            <div className="gallery-disclaimer rounded-2xl p-4 text-xs sm:text-sm leading-relaxed">
              <strong>Outcome Disclaimer:</strong> Every patient&apos;s oral
              health, bone density, and enamel structure is unique. Individual
              treatment results and durations vary and are confirmed only after
              an in-person clinical examination.
            </div>
          </div>
        </div>
      </section>

      {/* ===== 7.2 Treatment Filters & 7.3 Transformation Gallery ===== */}
      <section
        className="gallery-grid-section py-12 sm:py-16 lg:py-20"
        aria-labelledby="gallery-cases-heading"
      >
        <div className="gallery-container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8 sm:mb-10">
            <div>
              <h2
                id="gallery-cases-heading"
                className="gallery-section-heading font-semibold tracking-tight"
              >
                Transformation Gallery
              </h2>
              <p className="text-sm sm:text-base gallery-subintro mt-1">
                Filter by treatment type or select any case for full clinical
                details.
              </p>
            </div>

            {!loading && !error && (
              <span className="text-xs sm:text-sm font-medium gallery-subintro">
                Showing {filteredCases.length} of {cases.length} documented cases
              </span>
            )}
          </div>

          {galleryFilters.length > 1 && (
            <div
              className="flex flex-wrap gap-2 mb-8 sm:mb-10"
              role="tablist"
              aria-label="Filter smile gallery cases"
            >
              {galleryFilters.map((filter) => {
                const isActive = selectedFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedFilter(filter)}
                    className={`gallery-filter-pill px-4 py-2 rounded-full text-xs sm:text-sm font-medium ${
                      isActive ? "is-active" : ""
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>
          )}

          {loading ? (
            <p className="text-sm gallery-subintro text-center py-8">
              Loading documented smile cases...
            </p>
          ) : error ? (
            <div className="text-center py-8 space-y-3">
              <p className="text-sm">{error}</p>
              <button
                type="button"
                onClick={fetchGallery}
                className="gallery-btn gallery-btn-primary px-5 py-2.5 rounded-full text-xs font-semibold"
              >
                Retry
              </button>
            </div>
          ) : filteredCases.length === 0 ? (
            <p className="text-sm gallery-subintro text-center py-8">
              No documented cases found for this filter.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCases.map((item) => (
                <article
                  key={item.id}
                  className="gallery-card rounded-2xl sm:rounded-3xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="grid grid-cols-2 gap-0.5 gallery-ba-grid">
                      <figure className="relative gallery-ba-frame overflow-hidden">
                        <img
                          src={item.beforeImg}
                          alt={`${item.treatmentName} before treatment`}
                          className="gallery-ba-img w-full h-full object-cover"
                          loading="lazy"
                        />
                        <figcaption className="gallery-ba-label gallery-ba-before px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider">
                          Before
                        </figcaption>
                      </figure>

                      <figure className="relative gallery-ba-frame overflow-hidden">
                        <img
                          src={item.afterImg}
                          alt={`${item.treatmentName} after treatment`}
                          className="gallery-ba-img w-full h-full object-cover"
                          loading="lazy"
                        />
                        <figcaption className="gallery-ba-label gallery-ba-after px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider">
                          After
                        </figcaption>
                      </figure>
                    </div>

                    <div className="p-5 sm:p-6 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="gallery-cat-pill px-2.5 py-1 rounded-full text-[11px] font-semibold">
                          {item.category}
                        </span>
                        {item.duration && (
                          <span className="text-xs font-medium gallery-subintro">
                            {item.duration}
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg sm:text-xl font-semibold tracking-tight">
                        {item.treatmentName}
                      </h3>

                      <p className="text-sm leading-relaxed gallery-subintro">
                        {item.brief}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-1">
                    <button
                      type="button"
                      onClick={() => openCaseModal(item)}
                      className="gallery-btn gallery-btn-primary w-full inline-flex items-center justify-center px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold"
                    >
                      View Case Details
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ===== 7.5 Patient Consent & Privacy Section ===== */}
      <section
        className="gallery-consent py-12 sm:py-16 lg:py-20"
        aria-labelledby="patient-consent-heading"
      >
        <div className="gallery-container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="gallery-consent-box rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-10 space-y-6">
            <div className="max-w-2xl space-y-2.5">
              <span className="gallery-eyebrow inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide uppercase">
                <span className="gallery-eyebrow-dot" aria-hidden="true" />
                Ethics &amp; Privacy
              </span>
              <h2
                id="patient-consent-heading"
                className="gallery-section-heading font-semibold tracking-tight"
              >
                Patient Consent &amp; Clinical Photography Standards
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="consent-item-card rounded-2xl p-5 space-y-1.5">
                <h3 className="text-sm sm:text-base font-semibold">
                  Explicit Permission for Photographs
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed gallery-subintro">
                  Every clinical photograph is captured only after signed,
                  informed consent from the patient or legal guardian.
                </p>
              </div>

              <div className="consent-item-card rounded-2xl p-5 space-y-1.5">
                <h3 className="text-sm sm:text-base font-semibold">
                  Permission for Public Display
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed gallery-subintro">
                  Separate written approval is obtained specifically for
                  educational website and in-clinic gallery display.
                </p>
              </div>

              <div className="consent-item-card rounded-2xl p-5 space-y-1.5">
                <h3 className="text-sm sm:text-base font-semibold">
                  Privacy Protection
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed gallery-subintro">
                  Patients may withdraw display permission at any time, and
                  original clinical records remain strictly confidential.
                </p>
              </div>

              <div className="consent-item-card rounded-2xl p-5 space-y-1.5">
                <h3 className="text-sm sm:text-base font-semibold">
                  No Identifying Information
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed gallery-subintro">
                  Close-up dental framing and anonymized case IDs ensure no
                  names, contact details, or unnecessary facial identifiers appear.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== 7.4 Individual Case Details Modal ===== */}
      {activeCase && (
        <div
          className="gallery-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-modal-title"
          onClick={() => setActiveCase(null)}
        >
          <div
            className="gallery-modal w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl sm:rounded-3xl p-5 sm:p-8 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b gallery-modal-header">
              <div>
                <span className="gallery-cat-pill px-3 py-1 rounded-full text-xs font-semibold">
                  Case #{activeCase.id} · {activeCase.category}
                </span>
                <h2
                  id="case-modal-title"
                  className="text-xl sm:text-2xl font-semibold tracking-tight mt-2"
                >
                  {activeCase.treatmentName}
                </h2>
                {activeCase.duration && (
                  <p className="text-xs sm:text-sm gallery-subintro mt-0.5">
                    Treatment Duration: {activeCase.duration}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setActiveCase(null)}
                className="gallery-close-btn px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold"
                aria-label="Close case details"
              >
                Close &times;
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="relative gallery-slider-box rounded-2xl overflow-hidden select-none">
                <img
                  src={activeCase.afterImg}
                  alt={`${activeCase.treatmentName} after`}
                  className="w-full h-full object-cover block"
                />
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                >
                  <img
                    src={activeCase.beforeImg}
                    alt={`${activeCase.treatmentName} before`}
                    className="w-full h-full object-cover block"
                  />
                </div>
                <div
                  className="gallery-slider-divider"
                  style={{ left: `${sliderPos}%` }}
                  aria-hidden="true"
                />
                <span className="gallery-ba-label gallery-ba-before px-3 py-1 rounded-full text-xs font-semibold uppercase">
                  Before
                </span>
                <span className="gallery-ba-label gallery-ba-after px-3 py-1 rounded-full text-xs font-semibold uppercase">
                  After
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-medium gallery-subintro shrink-0">
                  Drag to compare:
                </span>
                <input
                  type="range"
                  min="5"
                  max="95"
                  value={sliderPos}
                  onChange={(e) => setSliderPos(Number(e.target.value))}
                  aria-label="Compare before and after photographs"
                  className="gallery-range w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="case-detail-box rounded-2xl p-4 sm:p-5 space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider gallery-kicker">
                  Patient Concern
                </h3>
                <p className="text-sm leading-relaxed gallery-intro">
                  {activeCase.details.patientConcern}
                </p>
              </div>

              <div className="case-detail-box rounded-2xl p-4 sm:p-5 space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider gallery-kicker">
                  Initial Condition
                </h3>
                <p className="text-sm leading-relaxed gallery-intro">
                  {activeCase.details.initialCondition}
                </p>
              </div>

              <div className="case-detail-box rounded-2xl p-4 sm:p-5 space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider gallery-kicker">
                  Dentist&apos;s Assessment
                </h3>
                <p className="text-sm leading-relaxed gallery-intro">
                  {activeCase.details.dentistAssessment}
                </p>
              </div>

              <div className="case-detail-box rounded-2xl p-4 sm:p-5 space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider gallery-kicker">
                  Treatment Performed
                </h3>
                <p className="text-sm leading-relaxed gallery-intro">
                  {activeCase.details.treatmentPerformed}
                </p>
              </div>
            </div>

            {activeCase.details.treatmentStages.length > 0 && (
              <div className="case-detail-box rounded-2xl p-4 sm:p-5 space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider gallery-kicker">
                  Treatment Stages
                </h3>
                <ul className="space-y-2">
                  {activeCase.details.treatmentStages.map((stage) => (
                    <li key={stage} className="flex items-start gap-2.5 text-sm gallery-intro">
                      <span className="gallery-dot mt-1.5 shrink-0" aria-hidden="true" />
                      <span>{stage}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="case-detail-box case-detail-soft rounded-2xl p-4 sm:p-5 space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider gallery-kicker">
                  Final Outcome
                </h3>
                <p className="text-sm leading-relaxed gallery-intro">
                  {activeCase.details.finalOutcome}
                </p>
              </div>

              <div className="case-detail-box rounded-2xl p-4 sm:p-5 space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider gallery-kicker">
                  Aftercare
                </h3>
                <p className="text-sm leading-relaxed gallery-intro">
                  {activeCase.details.aftercare}
                </p>
              </div>
            </div>

            <div className="gallery-disclaimer rounded-2xl p-4 text-xs sm:text-sm">
              <strong>Consent &amp; Outcome Disclaimer:</strong>{" "}
              {activeCase.details.consentDisclaimer}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
              <a
                href="/book-appointment"
                className="gallery-btn gallery-btn-primary inline-flex items-center justify-center px-6 py-3 rounded-full text-sm font-semibold"
              >
                Book a Consultation
              </a>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
