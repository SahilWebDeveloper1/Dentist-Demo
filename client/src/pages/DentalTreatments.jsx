import React, { useEffect, useMemo, useState } from "react";
import "./styles/treatments.css";
import { publicApi } from "../api/publicApi";
import heroImg from "../assets/treatments-hero.png";

function normalizeCategory(cat) {
  return {
    id: cat.slug || cat._id || cat.name,
    code: cat.code || "",
    label: cat.name || cat.label || "",
  };
}

function normalizeTreatment(t) {
  const categoryLabel =
    typeof t.category === "object" && t.category !== null
      ? t.category.name || t.category.label || ""
      : t.category || "";
  const categoryId =
    typeof t.category === "object" && t.category !== null
      ? t.category.slug || t.category._id || t.category.name || ""
      : t.category || "";

  return {
    slug: t.slug,
    name: t.name || t.title || "",
    category: categoryLabel,
    categoryId,
    description: t.description || t.shortDescription || "",
    image: t.image?.url || (typeof t.image === "string" ? t.image : ""),
    featured: Boolean(t.isFeatured ?? t.featured),
    popular: Boolean(t.isPopular ?? t.popular),
    offered: t.isOffered !== false && t.offered !== false,
  };
}

const DentalTreatments = () => {
  const [categories, setCategories] = useState([
    { id: "All", code: "All", label: "All Categories" },
  ]);
  const [treatments, setTreatments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [quickFilter, setQuickFilter] = useState("all"); // "all" | "featured" | "popular"

  const fetchCatalog = () => {
    setLoading(true);
    setError("");
    Promise.all([
      publicApi.getTreatmentCategories(),
      publicApi.getTreatments(),
    ])
      .then(([catRes, trRes]) => {
        const rawCats = catRes?.data?.categories || catRes?.categories || catRes?.data || [];
        const normalizedCats = Array.isArray(rawCats)
          ? rawCats.map(normalizeCategory)
          : [];
        setCategories([
          { id: "All", code: "All", label: "All Categories" },
          ...normalizedCats,
        ]);

        const rawTreatments = trRes?.data?.treatments || trRes?.treatments || trRes?.data || [];
        const normalizedTreatments = Array.isArray(rawTreatments)
          ? rawTreatments.map(normalizeTreatment)
          : [];
        setTreatments(normalizedTreatments);
      })
      .catch((err) => {
        setError(err?.message || "Unable to load treatments right now.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchCatalog();
  }, []);

  const offeredTreatments = useMemo(
    () => treatments.filter((item) => item.offered),
    [treatments]
  );

  const filteredTreatments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return offeredTreatments.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" ||
        item.categoryId === selectedCategory ||
        item.category === selectedCategory;
      const matchesQuick =
        quickFilter === "all" ||
        (quickFilter === "featured" && item.featured) ||
        (quickFilter === "popular" && item.popular);
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query);

      return matchesCategory && matchesQuick && matchesQuery;
    });
  }, [offeredTreatments, searchQuery, selectedCategory, quickFilter]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setQuickFilter("all");
  };

  return (
    <main className="treatments-page min-h-screen">
      {/* ===== 6.1 Treatments Hero ===== */}
      <section
        className="treatments-hero relative overflow-hidden"
        aria-labelledby="treatments-hero-heading"
      >
        <div className="treatments-container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5 sm:space-y-6">
              <span className="treatments-eyebrow inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium tracking-wide uppercase">
                <span className="treatments-eyebrow-dot" aria-hidden="true" />
                Our Clinical Services
              </span>

              <h1
                id="treatments-hero-heading"
                className="treatments-hero-title font-semibold tracking-tight"
              >
                Comprehensive dental treatments tailored to your comfort.
              </h1>

              <p className="treatments-intro text-base sm:text-lg leading-relaxed max-w-xl">
                From routine preventive checkups and painless root canals to
                clear aligners and 3D-guided implants, every procedure is
                delivered with clear visual explanations and zero pressure.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href="/book-appointment"
                  className="treatments-btn treatments-btn-primary inline-flex items-center justify-center px-6 py-3.5 rounded-full text-sm font-semibold"
                >
                  Book Consultation
                </a>
                <a
                  href="#treatment-catalog"
                  className="treatments-btn treatments-btn-secondary inline-flex items-center justify-center px-5 py-3.5 rounded-full text-sm font-medium"
                >
                  Browse Treatments
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <figure className="treatments-hero-media relative rounded-2xl sm:rounded-3xl overflow-hidden">
                <img
                  src={heroImg}
                  alt="Calm sunlit dental treatment suite with ergonomic chair and pale eucalyptus cabinetry"
                  className="treatments-hero-img w-full h-full object-cover"
                  loading="eager"
                />
                <figcaption className="treatments-hero-caption flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5 sm:py-3.5">
                  <span className="text-xs sm:text-sm font-medium">
                    Evidence-Based Multi-Specialty Care
                  </span>
                  <span className="treatments-caption-tag text-[11px] sm:text-xs font-medium px-2.5 py-1 rounded-full">
                    {offeredTreatments.length} Treatments · {Math.max(0, categories.length - 1)} Categories
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* ===== 6.2 Categories & 6.4 Search / Filter + 6.3 Listing Cards ===== */}
      <section
        id="treatment-catalog"
        className="treatments-catalog py-14 sm:py-20"
        aria-labelledby="treatments-catalog-heading"
      >
        <div className="treatments-container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header + Search + Quick Filters */}
          <div className="space-y-6 mb-8 sm:mb-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <div className="max-w-2xl space-y-2.5">
                <span className="treatments-eyebrow inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium tracking-wide uppercase">
                  <span className="treatments-eyebrow-dot" aria-hidden="true" />
                  Treatment Directory
                </span>

                <h2
                  id="treatments-catalog-heading"
                  className="treatments-section-heading font-semibold tracking-tight"
                >
                  Explore treatments by category or name.
                </h2>
              </div>

              {/* Search Input */}
              <div className="w-full lg:w-80">
                <label htmlFor="treatment-search" className="sr-only">
                  Search treatments by name
                </label>
                <div className="relative">
                  <input
                    id="treatment-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search treatment (e.g. Implants, Braces)..."
                    className="treatments-search-input w-full rounded-full px-4 py-2.5 pl-10 text-sm"
                  />
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="w-4 h-4 treatments-search-icon"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="M20 20l-3.5-3.5" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Featured & Popular Quick Toggles + Count */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuickFilter("all")}
                  aria-pressed={quickFilter === "all"}
                  className={`quick-filter-pill px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium ${
                    quickFilter === "all" ? "is-active" : ""
                  }`}
                >
                  All Treatments
                </button>
                <button
                  type="button"
                  onClick={() => setQuickFilter("featured")}
                  aria-pressed={quickFilter === "featured"}
                  className={`quick-filter-pill px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium ${
                    quickFilter === "featured" ? "is-active" : ""
                  }`}
                >
                  Featured Treatments
                </button>
                <button
                  type="button"
                  onClick={() => setQuickFilter("popular")}
                  aria-pressed={quickFilter === "popular"}
                  className={`quick-filter-pill px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium ${
                    quickFilter === "popular" ? "is-active" : ""
                  }`}
                >
                  Popular Treatments
                </button>
              </div>

              {!loading && !error && (
                <span className="text-xs sm:text-sm font-medium treatments-subintro">
                  Showing {filteredTreatments.length} of {offeredTreatments.length} treatments
                </span>
              )}
            </div>

            {/* 6.2 Dynamic Category Filter Pills */}
            <div
              className="flex flex-wrap gap-2 pt-1"
              role="tablist"
              aria-label="Filter by treatment category"
            >
              {categories.map((cat) => {
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`category-pill px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium ${
                      isActive ? "is-active" : ""
                    }`}
                  >
                    {cat.code && cat.code !== "All"
                      ? `${cat.code}. ${cat.label}`
                      : cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6.3 Treatment Listing Cards */}
          {loading ? (
            <div className="treatments-empty rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center">
              <p className="text-sm treatments-subintro">
                Loading treatments...
              </p>
            </div>
          ) : error ? (
            <div className="treatments-empty rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center space-y-4">
              <h3 className="text-lg sm:text-xl font-semibold">
                Unable to load treatments
              </h3>
              <p className="text-sm treatments-subintro max-w-md mx-auto">
                {error}
              </p>
              <button
                type="button"
                onClick={fetchCatalog}
                className="treatments-btn treatments-btn-primary px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : filteredTreatments.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {filteredTreatments.map((treatment) => (
                <article
                  key={treatment.slug}
                  className="treatment-card rounded-2xl sm:rounded-3xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="treatment-media relative overflow-hidden">
                      {treatment.image ? (
                        <img
                          src={treatment.image}
                          alt={treatment.name}
                          className="treatment-img w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full min-h-48 flex items-center justify-center text-lg font-semibold">
                          {treatment.name}
                        </div>
                      )}
                      {treatment.category && (
                        <span className="treatment-cat-badge px-3 py-1 rounded-full text-[11px] font-semibold">
                          {treatment.category}
                        </span>
                      )}
                    </div>

                    <div className="p-5 sm:p-6 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-lg sm:text-xl font-semibold tracking-tight">
                          {treatment.name}
                        </h3>
                        {(treatment.featured || treatment.popular) && (
                          <span className="treatment-tag-pill shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider">
                            {treatment.featured ? "Featured" : "Popular"}
                          </span>
                        )}
                      </div>

                      <p className="text-sm leading-relaxed treatments-subintro">
                        {treatment.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-2 flex flex-wrap items-center gap-2.5">
                    <a
                      href={`/treatments/${treatment.slug}`}
                      className="treatments-btn treatments-btn-secondary flex-1 min-w-30 inline-flex items-center justify-center px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium text-center"
                    >
                      Learn More
                    </a>
                    <a
                      href={`/book-appointment?treatment=${treatment.slug}`}
                      className="treatments-btn treatments-btn-primary flex-1 min-w-35 inline-flex items-center justify-center px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-center"
                    >
                      Book Consultation
                    </a>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="treatments-empty rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center space-y-4">
              <h3 className="text-lg sm:text-xl font-semibold">
                No matching treatments found
              </h3>
              <p className="text-sm treatments-subintro max-w-md mx-auto">
                Try clearing your search term or switching back to all
                categories.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="treatments-btn treatments-btn-primary px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ===== 6.5 Treatment CTA ===== */}
      <section
        className="treatments-cta py-12 sm:py-16 lg:py-20"
        aria-labelledby="treatments-cta-heading"
      >
        <div className="treatments-container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="treatments-cta-banner rounded-2xl sm:rounded-3xl p-6 sm:p-10 lg:p-12">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-2xl space-y-2.5">
                <span className="treatments-cta-eyebrow inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium tracking-wide uppercase">
                  <span className="treatments-eyebrow-dot" aria-hidden="true" />
                  Need Guidance?
                </span>

                <h2
                  id="treatments-cta-heading"
                  className="treatments-section-heading font-semibold tracking-tight"
                >
                  Unsure which treatment you need?
                </h2>

                <p className="text-sm sm:text-base treatments-intro leading-relaxed">
                  Book a dental consultation for a gentle assessment and clear
                  options—or contact the clinic and our care coordinator will
                  help you choose the right slot.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <a
                  href="/book-appointment"
                  className="treatments-btn treatments-btn-primary inline-flex items-center justify-center px-6 py-3.5 rounded-full text-sm font-semibold text-center"
                >
                  Book a Dental Consultation
                </a>
                <a
                  href="/contact"
                  className="treatments-btn treatments-btn-secondary inline-flex items-center justify-center px-6 py-3.5 rounded-full text-sm font-medium text-center"
                >
                  Contact the Clinic
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default DentalTreatments;
