import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./styles/blogPost.css";
import { publicApi } from "../api/publicApi";

function formatArticleDate(value) {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function normalizeBlogPost(item) {
  if (!item) return null;

  const sections = Array.isArray(item.sections)
    ? item.sections.map((sec, idx) => ({
        id: sec.id || `section-${idx + 1}`,
        heading: sec.heading || sec.title || `Section ${idx + 1}`,
        body: sec.body || sec.content || "",
      }))
    : [];

  const bodyParagraphs =
    sections.length === 0 && typeof item.content === "string"
      ? item.content
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean)
      : [];

  const relatedTreatments = Array.isArray(item.relatedTreatments)
    ? item.relatedTreatments
    : Array.isArray(item.relatedTreatmentSlugs)
    ? item.relatedTreatmentSlugs
    : [];

  return {
    slug: item.slug,
    title: item.title || "",
    category: item.category || "Dental Care",
    coverImage: item.coverImage || item.thumbnail || "",
    inlineImage: item.inlineImage || "",
    inlineImageCaption:
      item.inlineImageCaption ||
      "Calm, modern clinical care focused on patient comfort and clear communication.",
    author:
      typeof item.author === "string"
        ? item.author
        : item.author?.name || "Serene Dental Editorial Team",
    reviewer:
      typeof item.reviewer === "string"
        ? item.reviewer
        : item.reviewedBy || "",
    publishedAt: formatArticleDate(item.publishedAt || item.createdAt),
    updatedAt: formatArticleDate(item.updatedAt),
    readTime: item.readTime || "",
    sections,
    bodyParagraphs,
    references: Array.isArray(item.references) ? item.references : [],
    relatedTreatments: relatedTreatments
      .map((tr) =>
        typeof tr === "string"
          ? { slug: tr, label: tr }
          : { slug: tr.slug, label: tr.label || tr.name || tr.slug }
      )
      .filter((tr) => tr.slug),
  };
}

export default function BlogPost() {
  const { slug } = useParams();

  const [article, setArticle] = useState(null);
  const [relatedArticles, setRelatedArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadPost() {
      try {
        setLoading(true);
        setError("");
        const [postRes, listRes] = await Promise.all([
          publicApi.getBlogPostBySlug(slug),
          publicApi.getBlogPosts().catch(() => null),
        ]);

        if (ignore) return;

        const postData = postRes?.data ?? postRes?.post ?? postRes ?? null;
        setArticle(normalizeBlogPost(postData));

        const list = Array.isArray(listRes?.data)
          ? listRes.data
          : Array.isArray(listRes?.posts)
          ? listRes.posts
          : Array.isArray(listRes)
          ? listRes
          : [];

        setRelatedArticles(
          list
            .filter((item) => item.slug && item.slug !== slug)
            .slice(0, 3)
            .map((item) => ({
              slug: item.slug,
              title: item.title,
              category: item.category || "Dental Care",
              coverImage: item.coverImage || item.thumbnail || "",
            }))
        );
      } catch (err) {
        if (!ignore) {
          setError(err?.message || "Unable to load this article.");
          setArticle(null);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    if (slug) {
      loadPost();
    }

    return () => {
      ignore = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="bp-page min-h-screen py-20 px-4">
        <div className="mx-auto max-w-2xl bp-not-found rounded-3xl p-8 text-center">
          <p className="text-sm sm:text-base bp-subintro">Loading article...</p>
        </div>
      </main>
    );
  }

  if (error || !article) {
    return (
      <main className="bp-page min-h-screen py-20 px-4">
        <div className="mx-auto max-w-2xl bp-not-found rounded-3xl p-8 text-center space-y-4">
          <h1 className="text-2xl sm:text-3xl font-semibold">
            Article not found
          </h1>
          <p className="text-sm sm:text-base bp-subintro">
            {error ||
              "The Dental Journal article you requested could not be found."}
          </p>
          <Link
            to="/blog"
            className="bp-btn bp-btn-primary inline-flex items-center justify-center px-6 py-3 rounded-full text-sm font-semibold"
          >
            &larr; Back to Dental Journal
          </Link>
        </div>
      </main>
    );
  }

  const hasToc = article.sections.length > 0 || article.references.length > 0;

  return (
    <main className="bp-page min-h-screen">
      {/* ===== Article Header & Cover Image ===== */}
      <article>
        <header className="bp-hero relative overflow-hidden py-10 sm:py-14 lg:py-16">
          <div className="bp-container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-6">
            <nav aria-label="Breadcrumb">
              <Link
                to="/blog"
                className="bp-back-link inline-flex items-center gap-2 text-xs sm:text-sm font-medium px-3.5 py-1.5 rounded-full"
              >
                &larr; Back to Dental Journal
              </Link>
            </nav>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="bp-cat-pill px-3 py-1 rounded-full font-semibold">
                  {article.category}
                </span>
                {article.readTime && (
                  <span className="bp-subintro">{article.readTime}</span>
                )}
              </div>

              <h1 className="bp-title font-semibold tracking-tight">
                {article.title}
              </h1>

              {/* Author, Medical Reviewer, Published & Updated Dates */}
              <div className="bp-meta-bar rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                {article.author && (
                  <div>
                    <span className="block font-semibold uppercase tracking-wider bp-kicker">
                      Author
                    </span>
                    <span className="font-medium mt-0.5 block">
                      {article.author}
                    </span>
                  </div>
                )}
                {article.reviewer && (
                  <div>
                    <span className="block font-semibold uppercase tracking-wider bp-kicker">
                      Medical Reviewer
                    </span>
                    <span className="font-medium mt-0.5 block">
                      {article.reviewer}
                    </span>
                  </div>
                )}
                {article.publishedAt && (
                  <div>
                    <span className="block font-semibold uppercase tracking-wider bp-kicker">
                      Published
                    </span>
                    <span className="font-medium mt-0.5 block">
                      {article.publishedAt}
                    </span>
                  </div>
                )}
                {article.updatedAt && (
                  <div>
                    <span className="block font-semibold uppercase tracking-wider bp-kicker">
                      Last Updated
                    </span>
                    <span className="font-medium mt-0.5 block">
                      {article.updatedAt}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Cover Image */}
            {article.coverImage && (
              <figure className="bp-cover-media rounded-2xl sm:rounded-3xl overflow-hidden">
                <img
                  src={article.coverImage}
                  alt={article.title}
                  className="w-full h-full object-cover block"
                />
              </figure>
            )}
          </div>
        </header>

        {/* ===== Table of Contents + Article Body ===== */}
        <section className="bp-body py-10 sm:py-14 lg:py-16">
          <div className="bp-container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Left Sidebar: Table of Contents & Relevant Treatments */}
              {(hasToc || article.relatedTreatments.length > 0) && (
                <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
                  {hasToc && (
                    <nav
                      className="bp-toc-card rounded-2xl p-5 space-y-3"
                      aria-label="Table of contents"
                    >
                      <h2 className="text-xs font-semibold uppercase tracking-wider bp-kicker">
                        Table of Contents
                      </h2>
                      <ul className="space-y-2 text-sm">
                        {article.sections.map((sec, idx) => (
                          <li key={sec.id}>
                            <a href={`#${sec.id}`} className="bp-toc-link">
                              {idx + 1}. {sec.heading}
                            </a>
                          </li>
                        ))}
                        {article.references.length > 0 && (
                          <li>
                            <a
                              href="#medical-references"
                              className="bp-toc-link"
                            >
                              {article.sections.length + 1}. References &amp;
                              Sources
                            </a>
                          </li>
                        )}
                      </ul>
                    </nav>
                  )}

                  {article.relatedTreatments.length > 0 && (
                    <div className="bp-treatments-box rounded-2xl p-5 space-y-3">
                      <h2 className="text-xs font-semibold uppercase tracking-wider bp-kicker">
                        Relevant Treatments
                      </h2>
                      <div className="flex flex-col gap-2">
                        {article.relatedTreatments.map((tr) => (
                          <Link
                            key={tr.slug}
                            to={`/treatments/${tr.slug}`}
                            className="bp-treatment-link rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium flex items-center justify-between"
                          >
                            <span>{tr.label}</span>
                            <span aria-hidden="true">&rarr;</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </aside>
              )}

              {/* Right: Article Content, Inline Image & References */}
              <div
                className={`${
                  hasToc || article.relatedTreatments.length > 0
                    ? "lg:col-span-8"
                    : "lg:col-span-12"
                } space-y-8`}
              >
                <div className="bp-disclaimer-box rounded-2xl p-4 text-xs sm:text-sm leading-relaxed">
                  <strong>Educational Guidance:</strong> This article is
                  reviewed by a qualified DCI-registered dentist for general
                  awareness and does not replace an in-person clinical diagnosis.
                </div>

                {article.sections.length > 0 ? (
                  <>
                    {article.sections.slice(0, 2).map((sec) => (
                      <section key={sec.id} id={sec.id} className="space-y-2.5">
                        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">
                          {sec.heading}
                        </h2>
                        <p className="text-sm sm:text-base leading-relaxed bp-intro">
                          {sec.body}
                        </p>
                      </section>
                    ))}

                    {article.inlineImage && (
                      <figure className="bp-inline-media rounded-2xl overflow-hidden">
                        <img
                          src={article.inlineImage}
                          alt={`Clinical illustration for ${article.category}`}
                          className="w-full h-full object-cover block"
                          loading="lazy"
                        />
                        <figcaption className="px-4 py-3 text-xs bp-subintro bp-inline-caption">
                          {article.inlineImageCaption}
                        </figcaption>
                      </figure>
                    )}

                    {article.sections.slice(2).map((sec) => (
                      <section key={sec.id} id={sec.id} className="space-y-2.5">
                        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">
                          {sec.heading}
                        </h2>
                        <p className="text-sm sm:text-base leading-relaxed bp-intro">
                          {sec.body}
                        </p>
                      </section>
                    ))}
                  </>
                ) : (
                  <div className="space-y-4">
                    {article.bodyParagraphs.map((paragraph, idx) => (
                      <p
                        key={idx}
                        className="text-sm sm:text-base leading-relaxed bp-intro"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                )}

                {/* References / Medical Sources */}
                {article.references.length > 0 && (
                  <section
                    id="medical-references"
                    className="bp-references-box rounded-2xl p-5 sm:p-6 space-y-3"
                  >
                    <h2 className="text-sm font-semibold uppercase tracking-wider bp-kicker">
                      References &amp; Medical Sources
                    </h2>
                    <ul className="space-y-2 text-xs sm:text-sm bp-subintro">
                      {article.references.map((ref, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span
                            className="bp-dot mt-1.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{ref}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Book Appointment CTA */}
                <div className="bp-cta-banner rounded-2xl sm:rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="space-y-1.5">
                    <h2 className="text-xl sm:text-2xl font-semibold">
                      Have questions about your smile?
                    </h2>
                    <p className="text-sm bp-intro">
                      Book an unhurried consultation with our dental team.
                    </p>
                  </div>
                  <Link
                    to="/book-appointment"
                    className="bp-btn bp-btn-primary px-6 py-3 rounded-full text-sm font-semibold text-center shrink-0"
                  >
                    Book Appointment
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </article>

      {/* ===== Related Articles ===== */}
      {relatedArticles.length > 0 && (
        <section className="bp-related py-12 sm:py-16">
          <div className="bp-container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-3 mb-7">
              <h2 className="text-xl sm:text-2xl font-semibold">
                Related Articles
              </h2>
              <Link
                to="/blog"
                className="bp-btn bp-btn-secondary px-4 py-2 rounded-full text-xs sm:text-sm font-medium"
              >
                All Articles &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedArticles.map((rel) => (
                <article
                  key={rel.slug}
                  className="bp-related-card rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {rel.coverImage && (
                      <div className="bp-related-media overflow-hidden">
                        <img
                          src={rel.coverImage}
                          alt={rel.title}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                    )}
                    <div className="p-5 space-y-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider bp-kicker">
                        {rel.category}
                      </span>
                      <h3 className="text-base sm:text-lg font-semibold leading-snug">
                        {rel.title}
                      </h3>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <Link
                      to={`/blog/${rel.slug}`}
                      className="bp-btn bp-btn-secondary w-full inline-flex items-center justify-center px-4 py-2 rounded-full text-xs font-semibold"
                    >
                      Read More &rarr;
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
