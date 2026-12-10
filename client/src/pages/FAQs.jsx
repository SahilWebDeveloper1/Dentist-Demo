import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./styles/faqs.css";
import { publicApi } from "../api/publicApi";

function slugifyCategory(value) {
  return String(value || "general")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function FAQs() {
  const [rawFaqs, setRawFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeCategoryId, setActiveCategoryId] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [openKey, setOpenKey] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function loadFaqs() {
      try {
        setLoading(true);
        setError("");
        const res = await publicApi.getFaqs();
        if (ignore) return;
        const list = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res?.faqs)
          ? res.faqs
          : Array.isArray(res)
          ? res
          : [];
        setRawFaqs(list);
      } catch (err) {
        if (!ignore) {
          setError(err?.message || "Unable to load FAQs right now.");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadFaqs();
    return () => {
      ignore = true;
    };
  }, []);

  const categories = useMemo(() => {
    const grouped = new Map();

    for (const faq of rawFaqs) {
      const catTitle = faq.category || "General Questions";
      const catId = slugifyCategory(faq.categoryId || catTitle);

      if (!grouped.has(catId)) {
        grouped.set(catId, {
          id: catId,
          title: catTitle,
          subtitle: faq.categorySubtitle || "",
          items: [],
        });
      }

      grouped.get(catId).items.push({
        id: faq._id || faq.id,
        q: faq.question || faq.q || "",
        a: faq.answer || faq.a || "",
      });
    }

    return Array.from(grouped.values());
  }, [rawFaqs]);

  useEffect(() => {
    if (!openKey && categories.length > 0 && categories[0].items.length > 0) {
      setOpenKey(`${categories[0].id}-0`);
    }
  }, [categories, openKey]);

  const filteredCategories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return categories
      .filter((cat) => activeCategoryId === "all" || cat.id === activeCategoryId)
      .map((cat) => ({
        ...cat,
        items: cat.items.filter(
          (item) =>
            !query ||
            item.q.toLowerCase().includes(query) ||
            item.a.toLowerCase().includes(query)
        ),
      }))
      .filter((cat) => cat.items.length > 0);
  }, [categories, activeCategoryId, searchQuery]);

  const toggleItem = (key) => {
    setOpenKey((prev) => (prev === key ? null : key));
  };

  return (
    <main className="faqs-page min-h-screen">
      {/* ===== Hero & Search ===== */}
      <section
        className="faqs-hero relative overflow-hidden py-12 sm:py-16 lg:py-20"
        aria-labelledby="faqs-hero-heading"
      >
        <div className="faqs-container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-4">
              <span className="faqs-eyebrow inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium tracking-wide uppercase">
                <span className="faqs-eyebrow-dot" aria-hidden="true" />
                Patient Help Center
              </span>

              <h1
                id="faqs-hero-heading"
                className="faqs-hero-title font-semibold tracking-tight"
              >
                Frequently Asked Questions
              </h1>

              <p className="faqs-intro text-base sm:text-lg leading-relaxed">
                Browse clear answers organized by topic—from first-time visits
                and payment methods to clinically reviewed emergency guidance.
              </p>
            </div>

            <div className="w-full lg:w-80">
              <label htmlFor="faq-search" className="sr-only">
                Search FAQs
              </label>
              <div className="relative">
                <input
                  id="faq-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search questions (e.g. root canal, UPI)..."
                  className="faqs-search-input w-full rounded-full px-4 py-2.5 pl-10 text-sm"
                />
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="w-4 h-4 faqs-search-icon"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
              </div>
            </div>
          </div>

          {/* Category Tabs */}
          {categories.length > 0 && (
            <div
              className="flex flex-wrap gap-2 mt-8"
              role="tablist"
              aria-label="Filter FAQs by category"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeCategoryId === "all"}
                onClick={() => setActiveCategoryId("all")}
                className={`faqs-tab-pill px-4 py-2 rounded-full text-xs sm:text-sm font-medium ${
                  activeCategoryId === "all" ? "is-active" : ""
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => {
                const isActive = activeCategoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategoryId(cat.id)}
                    className={`faqs-tab-pill px-4 py-2 rounded-full text-xs sm:text-sm font-medium ${
                      isActive ? "is-active" : ""
                    }`}
                  >
                    {cat.title}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ===== Categorized FAQ Accordions ===== */}
      <section className="faqs-body py-12 sm:py-16 lg:py-20">
        <div className="faqs-container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-10">
          {loading ? (
            <div className="faqs-empty rounded-2xl sm:rounded-3xl p-8 text-center">
              <p className="text-sm faqs-subintro">Loading questions...</p>
            </div>
          ) : error ? (
            <div
              role="alert"
              className="faqs-empty rounded-2xl sm:rounded-3xl p-8 text-center space-y-3"
            >
              <h2 className="text-lg font-semibold">Unable to load FAQs</h2>
              <p className="text-sm faqs-subintro">{error}</p>
            </div>
          ) : filteredCategories.length > 0 ? (
            filteredCategories.map((category) => {
              const isEmergency =
                category.id.includes("emergency") ||
                category.title.toLowerCase().includes("emergency");

              return (
                <div
                  key={category.id}
                  className="faqs-category-block rounded-2xl sm:rounded-3xl p-5 sm:p-8 space-y-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b faqs-divider">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">
                        {category.title}
                      </h2>
                      {category.subtitle && (
                        <p className="text-xs sm:text-sm faqs-subintro mt-0.5">
                          {category.subtitle}
                        </p>
                      )}
                    </div>
                    <span className="faqs-count-pill px-3 py-1 rounded-full text-xs font-semibold self-start sm:self-auto">
                      {category.items.length}{" "}
                      {category.items.length === 1 ? "Question" : "Questions"}
                    </span>
                  </div>

                  {/* Clinical Hospital-Care Red-Flag Box inside Emergency Dentistry */}
                  {isEmergency && (
                    <div className="faqs-emergency-alert rounded-2xl p-4 sm:p-5 space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wider">
                        Clinically Reviewed Safety Notice · When Immediate
                        Hospital Care Is Necessary
                      </p>
                      <p className="text-xs sm:text-sm leading-relaxed faqs-intro">
                        Go directly to the nearest hospital emergency department
                        (or call <strong>112 / 108</strong> in India) instead of
                        waiting for a dental appointment if you experience:
                      </p>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs sm:text-sm faqs-intro pt-1">
                        <li>• Difficulty breathing or swallowing</li>
                        <li>
                          • Rapidly spreading facial, eye, or neck swelling
                        </li>
                        <li>
                          • Uncontrolled oral bleeding after 20+ mins of
                          pressure
                        </li>
                        <li>
                          • High fever with jaw stiffness or suspected jaw
                          fracture
                        </li>
                      </ul>
                    </div>
                  )}

                  <div className="space-y-3">
                    {category.items.map((item, idx) => {
                      const key = `${category.id}-${item.id || idx}`;
                      const isOpen = openKey === key;
                      return (
                        <div
                          key={key}
                          className="faqs-item rounded-2xl overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() => toggleItem(key)}
                            aria-expanded={isOpen}
                            className="faqs-item-btn w-full text-left px-5 py-4 flex items-center justify-between gap-4 text-sm sm:text-base font-semibold"
                          >
                            <span>{item.q}</span>
                            <span
                              aria-hidden="true"
                              className="text-lg leading-none"
                            >
                              {isOpen ? "−" : "+"}
                            </span>
                          </button>
                          {isOpen && (
                            <div className="px-5 pb-4 text-sm leading-relaxed faqs-subintro">
                              {item.a}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="faqs-empty rounded-2xl sm:rounded-3xl p-8 text-center space-y-4">
              <h2 className="text-lg sm:text-xl font-semibold">
                No matching questions found
              </h2>
              <p className="text-sm faqs-subintro">
                Try another keyword or reset back to all categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategoryId("all");
                }}
                className="faqs-btn faqs-btn-primary px-5 py-2.5 rounded-full text-sm font-semibold"
              >
                Reset Search
              </button>
            </div>
          )}

          {/* Bottom Help CTA */}
          <div className="faqs-cta-banner rounded-2xl sm:rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-semibold">
                Still have a question?
              </h2>
              <p className="text-sm faqs-intro">
                Speak with our reception team or schedule a consultation with a
                dentist.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/contact"
                className="faqs-btn faqs-btn-secondary px-5 py-3 rounded-full text-sm font-medium"
              >
                Contact Clinic
              </Link>
              <Link
                to="/book-appointment"
                className="faqs-btn faqs-btn-primary px-5 py-3 rounded-full text-sm font-semibold"
              >
                Book Appointment
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
