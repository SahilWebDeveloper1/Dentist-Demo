import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./styles/blog.css";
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

function normalizeArticle(item) {
  const authorLabel =
    typeof item.author === "string"
      ? item.author
      : item.author?.name || item.reviewedBy || "";

  return {
    id: item._id || item.id || item.slug,
    slug: item.slug,
    title: item.title || "",
    excerpt: item.excerpt || item.summary || "",
    category: item.category || "Dental Care",
    author: authorLabel,
    publishedAt: formatArticleDate(item.publishedAt || item.createdAt),
    readTime: item.readTime || "",
    thumbnail: item.thumbnail || item.coverImage || "",
    featured: Boolean(item.featured),
  };
}

export default function Blog() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCategory, setSelectedCategory] = useState("All Articles");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadArticles() {
      try {
        setLoading(true);
        setError("");
        const res = await publicApi.getBlogPosts();
        if (ignore) return;
        const list = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res?.posts)
          ? res.posts
          : Array.isArray(res)
          ? res
          : [];
        setArticles(list.map(normalizeArticle));
      } catch (err) {
        if (!ignore) {
          setError(err?.message || "Unable to load Dental Journal articles.");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadArticles();
    return () => {
      ignore = true;
    };
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(articles.map((a) => a.category).filter(Boolean))
    );
    return ["All Articles", ...unique];
  }, [articles]);

  const featuredArticle = useMemo(() => {
    if (articles.length === 0) return null;
    return articles.find((a) => a.featured) || articles[0];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesCat =
        selectedCategory === "All Articles" ||
        article.category === selectedCategory;
      const matchesQuery =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.excerpt.toLowerCase().includes(query) ||
        article.category.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });
  }, [articles, selectedCategory, searchQuery]);

  return (
    <main className="blog-page min-h-screen">
      {/* ===== 12.1 Blog Hero + Featured Article ===== */}
      <section
        className="blog-hero relative overflow-hidden py-12 sm:py-16 lg:py-20"
        aria-labelledby="blog-hero-heading"
      >
        <div className="blog-container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-4">
              <span className="blog-eyebrow inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium tracking-wide uppercase">
                <span className="blog-eyebrow-dot" aria-hidden="true" />
                Patient Education
              </span>

              <h1
                id="blog-hero-heading"
                className="blog-hero-title font-semibold tracking-tight"
              >
                Dental Journal
              </h1>

              <p className="blog-intro text-base sm:text-lg leading-relaxed">
                Clinician-reviewed guides on preventive hygiene, modern dental
                technology, and everyday oral care—written in plain language.
              </p>
            </div>

            {/* Search */}
            <div className="w-full lg:w-80">
              <label htmlFor="blog-search" className="sr-only">
                Search dental journal articles
              </label>
              <div className="relative">
                <input
                  id="blog-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles..."
                  className="blog-search-input w-full rounded-full px-4 py-2.5 pl-10 text-sm"
                />
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="w-4 h-4 blog-search-icon"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
              </div>
            </div>
          </div>

          {/* Featured Article Spotlight */}
          {featuredArticle && (
            <article className="blog-featured-card rounded-2xl sm:rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
              {featuredArticle.thumbnail && (
                <div className="lg:col-span-6 blog-featured-media relative overflow-hidden">
                  <img
                    src={featuredArticle.thumbnail}
                    alt={featuredArticle.title}
                    className="blog-featured-img w-full h-full object-cover"
                  />
                  <span className="blog-featured-badge px-3 py-1 rounded-full text-xs font-semibold">
                    Featured Article
                  </span>
                </div>
              )}

              <div
                className={`${
                  featuredArticle.thumbnail ? "lg:col-span-6" : "lg:col-span-12"
                } p-6 sm:p-8 lg:p-10 space-y-4`}
              >
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="blog-cat-pill px-3 py-1 rounded-full font-semibold">
                    {featuredArticle.category}
                  </span>
                  {featuredArticle.readTime && (
                    <span className="blog-subintro">
                      {featuredArticle.readTime}
                    </span>
                  )}
                </div>

                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                  {featuredArticle.title}
                </h2>

                <p className="text-sm sm:text-base leading-relaxed blog-intro">
                  {featuredArticle.excerpt}
                </p>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t blog-divider">
                  <div className="text-xs space-y-0.5">
                    {featuredArticle.author && (
                      <p className="font-semibold">{featuredArticle.author}</p>
                    )}
                    {featuredArticle.publishedAt && (
                      <p className="blog-subintro">
                        {featuredArticle.publishedAt}
                      </p>
                    )}
                  </div>

                  <Link
                    to={`/blog/${featuredArticle.slug}`}
                    className="blog-btn blog-btn-primary inline-flex items-center justify-center px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold"
                  >
                    Read More &rarr;
                  </Link>
                </div>
              </div>
            </article>
          )}
        </div>
      </section>

      {/* ===== 12.2 Categories & 12.3 Blog Listing ===== */}
      <section
        className="blog-listing py-12 sm:py-16 lg:py-20"
        aria-labelledby="blog-articles-heading"
      >
        <div className="blog-container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div>
              <h2
                id="blog-articles-heading"
                className="blog-section-heading font-semibold tracking-tight"
              >
                Browse by Category
              </h2>
            </div>
            <span className="text-xs sm:text-sm font-medium blog-subintro">
              Showing {filteredArticles.length} of {articles.length} articles
            </span>
          </div>

          {/* 12.2 Category Filter Pills */}
          {categories.length > 1 && (
            <div
              className="flex flex-wrap gap-2 mb-9"
              role="tablist"
              aria-label="Filter articles by category"
            >
              {categories.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(category)}
                    className={`blog-cat-tab px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium ${
                      isActive ? "is-active" : ""
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          )}

          {/* 12.3 Blog Listing Cards */}
          {loading ? (
            <div className="blog-empty rounded-2xl sm:rounded-3xl p-8 text-center">
              <p className="text-sm blog-subintro">Loading articles...</p>
            </div>
          ) : error ? (
            <div
              role="alert"
              className="blog-empty rounded-2xl sm:rounded-3xl p-8 text-center space-y-2"
            >
              <h3 className="text-lg font-semibold">
                Unable to load Dental Journal
              </h3>
              <p className="text-sm blog-subintro">{error}</p>
            </div>
          ) : filteredArticles.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArticles.map((article) => (
                <article
                  key={article.id}
                  className="blog-card rounded-2xl sm:rounded-3xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {article.thumbnail && (
                      <div className="blog-card-media relative overflow-hidden">
                        <img
                          src={article.thumbnail}
                          alt={article.title}
                          className="blog-card-img w-full h-full object-cover"
                          loading="lazy"
                        />
                        <span className="blog-card-cat px-3 py-1 rounded-full text-[11px] font-semibold">
                          {article.category}
                        </span>
                      </div>
                    )}

                    <div className="p-5 sm:p-6 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs blog-subintro">
                        <span>{article.publishedAt}</span>
                        <span>{article.readTime}</span>
                      </div>

                      <h3 className="text-lg sm:text-xl font-semibold tracking-tight leading-snug">
                        {article.title}
                      </h3>

                      <p className="text-sm leading-relaxed blog-subintro">
                        {article.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-3 border-t blog-divider flex items-center justify-between gap-3">
                    <span className="text-xs font-medium blog-subintro truncate">
                      {article.author}
                    </span>

                    <Link
                      to={`/blog/${article.slug}`}
                      className="blog-btn blog-btn-secondary shrink-0 px-4 py-2 rounded-full text-xs font-semibold"
                    >
                      Read More &rarr;
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="blog-empty rounded-2xl sm:rounded-3xl p-8 text-center space-y-4">
              <h3 className="text-lg font-semibold">
                No matching articles found
              </h3>
              <p className="text-sm blog-subintro">
                Try clearing your search or selecting All Articles.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All Articles");
                }}
                className="blog-btn blog-btn-primary px-5 py-2.5 rounded-full text-sm font-semibold"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
