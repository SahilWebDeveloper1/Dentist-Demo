import React, { useState } from "react";
import { publicApi } from "../../api/publicApi";
import { adminApi } from "../../api/adminApi";
import { useApiQuery } from "../../hooks/useApiQuery";
import LoadingState from "../../components/common/LoadingState";
import ErrorBanner from "../../components/common/ErrorBanner";

const TABS = [
  { id: "dentists", label: "Dentists" },
  { id: "treatments", label: "Treatments" },
  { id: "gallery", label: "Smile Gallery" },
  { id: "blog", label: "Dental Journal" },
  { id: "faqs", label: "FAQs" },
];

function extractList(res, keys = []) {
  for (const key of keys) {
    if (Array.isArray(res?.[key])) return res[key];
  }
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res)) return res;
  return [];
}

export default function AdminContent() {
  const [activeTab, setActiveTab] = useState("dentists");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);

  // Queries
  const dentistsQuery = useApiQuery(() => publicApi.getDentists(), [], {
    enabled: activeTab === "dentists",
  });
  const categoriesQuery = useApiQuery(
    () => publicApi.getTreatmentCategories(),
    [],
    { enabled: activeTab === "treatments" }
  );
  const treatmentsQuery = useApiQuery(() => publicApi.getTreatments(), [], {
    enabled: activeTab === "treatments",
  });
  const galleryQuery = useApiQuery(() => publicApi.getGalleryCases(), [], {
    enabled: activeTab === "gallery",
  });
  const blogQuery = useApiQuery(() => publicApi.getBlogPosts(), [], {
    enabled: activeTab === "blog",
  });
  const faqsQuery = useApiQuery(() => publicApi.getFaqs(), [], {
    enabled: activeTab === "faqs",
  });

  // Form States
  const [dentistForm, setDentistForm] = useState({
    name: "",
    designation: "",
    qualifications: "",
    specializations: "",
    experienceYears: "",
    registrationCouncil: "",
    registrationNumber: "",
    bio: "",
    photo: null,
  });

  const [catForm, setCatForm] = useState({ name: "", code: "" });
  const [treatmentForm, setTreatmentForm] = useState({
    name: "",
    category: "",
    shortDescription: "",
    description: "",
    featured: false,
    image: null,
  });

  const [galleryForm, setGalleryForm] = useState({
    title: "",
    category: "",
    description: "",
    duration: "",
    consentVerified: true,
    beforeImage: null,
    afterImage: null,
  });

  const [blogForm, setBlogForm] = useState({
    title: "",
    category: "",
    excerpt: "",
    content: "",
    reviewer: "",
    readTime: "4 min read",
    featured: false,
    coverImage: null,
  });

  const [faqForm, setFaqForm] = useState({
    category: "",
    question: "",
    answer: "",
  });

  const runAction = async (fn, onSuccess) => {
    try {
      setBusy(true);
      setActionError("");
      await fn();
      if (onSuccess) await onSuccess();
    } catch (err) {
      setActionError(err?.message || "Action failed. Please check your inputs.");
    } finally {
      setBusy(false);
    }
  };

  /* ===== Submit Handlers ===== */
  const handleCreateDentist = (e) => {
    e.preventDefault();
    const payload = {
      name: dentistForm.name.trim(),
      designation: dentistForm.designation.trim(),
      qualifications: dentistForm.qualifications.trim(),
      specializations: dentistForm.specializations
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      experienceYears: dentistForm.experienceYears
        ? Number(dentistForm.experienceYears)
        : undefined,
      registrationCouncil: dentistForm.registrationCouncil.trim(),
      registrationNumber: dentistForm.registrationNumber.trim(),
      bio: dentistForm.bio.trim(),
      ...(dentistForm.photo ? { photo: dentistForm.photo } : {}),
    };

    runAction(
      () => adminApi.createDentist(payload),
      async () => {
        setDentistForm({
          name: "",
          designation: "",
          qualifications: "",
          specializations: "",
          experienceYears: "",
          registrationCouncil: "",
          registrationNumber: "",
          bio: "",
          photo: null,
        });
        await dentistsQuery.refetch();
      }
    );
  };

  const handleCreateCategory = (e) => {
    e.preventDefault();
    runAction(
      () =>
        adminApi.createTreatmentCategory({
          name: catForm.name.trim(),
          code: catForm.code.trim(),
        }),
      async () => {
        setCatForm({ name: "", code: "" });
        await categoriesQuery.refetch();
      }
    );
  };

  const handleCreateTreatment = (e) => {
    e.preventDefault();
    const payload = {
      name: treatmentForm.name.trim(),
      category: treatmentForm.category,
      shortDescription: treatmentForm.shortDescription.trim(),
      description: treatmentForm.description.trim(),
      featured: treatmentForm.featured,
      ...(treatmentForm.image ? { image: treatmentForm.image } : {}),
    };

    runAction(
      () => adminApi.createTreatment(payload),
      async () => {
        setTreatmentForm({
          name: "",
          category: "",
          shortDescription: "",
          description: "",
          featured: false,
          image: null,
        });
        await treatmentsQuery.refetch();
      }
    );
  };

  const handleCreateGalleryCase = (e) => {
    e.preventDefault();
    const payload = {
      title: galleryForm.title.trim(),
      category: galleryForm.category.trim(),
      description: galleryForm.description.trim(),
      duration: galleryForm.duration.trim(),
      consentVerified: galleryForm.consentVerified,
      ...(galleryForm.beforeImage ? { beforeImage: galleryForm.beforeImage } : {}),
      ...(galleryForm.afterImage ? { afterImage: galleryForm.afterImage } : {}),
    };

    runAction(
      () => adminApi.createGalleryCase(payload),
      async () => {
        setGalleryForm({
          title: "",
          category: "",
          description: "",
          duration: "",
          consentVerified: true,
          beforeImage: null,
          afterImage: null,
        });
        await galleryQuery.refetch();
      }
    );
  };

  const handleCreateBlogPost = (e) => {
    e.preventDefault();
    const payload = {
      title: blogForm.title.trim(),
      category: blogForm.category.trim(),
      excerpt: blogForm.excerpt.trim(),
      content: blogForm.content.trim(),
      reviewer: blogForm.reviewer.trim(),
      readTime: blogForm.readTime.trim(),
      featured: blogForm.featured,
      ...(blogForm.coverImage ? { coverImage: blogForm.coverImage } : {}),
    };

    runAction(
      () => adminApi.createBlogPost(payload),
      async () => {
        setBlogForm({
          title: "",
          category: "",
          excerpt: "",
          content: "",
          reviewer: "",
          readTime: "4 min read",
          featured: false,
          coverImage: null,
        });
        await blogQuery.refetch();
      }
    );
  };

  const handleCreateFaq = (e) => {
    e.preventDefault();
    runAction(
      () =>
        adminApi.createFaq({
          category: faqForm.category.trim(),
          question: faqForm.question.trim(),
          answer: faqForm.answer.trim(),
        }),
      async () => {
        setFaqForm({ category: "", question: "", answer: "" });
        await faqsQuery.refetch();
      }
    );
  };

  const dentists = extractList(dentistsQuery.data, ["dentists"]);
  const categories = extractList(categoriesQuery.data, ["categories"]);
  const treatments = extractList(treatmentsQuery.data, ["treatments"]);
  const galleryCases = extractList(galleryQuery.data, ["cases"]);
  const blogPosts = extractList(blogQuery.data, ["posts"]);
  const faqs = extractList(faqsQuery.data, ["faqs"]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Content Management
        </h1>
        <p className="text-sm text-[#1F2624]/75 mt-1">
          Create and manage dentists, treatments, smile gallery cases, blog
          articles, and FAQs.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActionError("");
              setActiveTab(tab.id);
            }}
            className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === tab.id
                ? "bg-[#1F2624] text-[#FCFAF6]"
                : "border border-[#B99B72]/40 bg-white text-[#1F2624] hover:bg-[#DCEAE5]/65"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <ErrorBanner message={actionError} />

      {/* ===== 1. DENTISTS TAB ===== */}
      {activeTab === "dentists" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateDentist}
            className="rounded-3xl border border-[#B99B72]/30 bg-white p-6 space-y-4"
          >
            <h2 className="text-lg font-semibold">Add Dentist</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Full Name (e.g. Dr. Ananya Sharma)"
                value={dentistForm.name}
                onChange={(e) =>
                  setDentistForm({ ...dentistForm, name: e.target.value })
                }
                className="rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Designation"
                value={dentistForm.designation}
                onChange={(e) =>
                  setDentistForm({ ...dentistForm, designation: e.target.value })
                }
                className="rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Qualifications (e.g. BDS, MDS)"
                value={dentistForm.qualifications}
                onChange={(e) =>
                  setDentistForm({
                    ...dentistForm,
                    qualifications: e.target.value,
                  })
                }
                className="rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                placeholder="Specializations (comma-separated)"
                value={dentistForm.specializations}
                onChange={(e) =>
                  setDentistForm({
                    ...dentistForm,
                    specializations: e.target.value,
                  })
                }
                className="rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
              />
              <input
                type="number"
                min="0"
                placeholder="Experience Years"
                value={dentistForm.experienceYears}
                onChange={(e) =>
                  setDentistForm({
                    ...dentistForm,
                    experienceYears: e.target.value,
                  })
                }
                className="rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                placeholder="Registration Council & Number"
                value={dentistForm.registrationNumber}
                onChange={(e) =>
                  setDentistForm({
                    ...dentistForm,
                    registrationNumber: e.target.value,
                  })
                }
                className="rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
              />
            </div>

            <textarea
              rows="3"
              placeholder="Biography"
              value={dentistForm.bio}
              onChange={(e) =>
                setDentistForm({ ...dentistForm, bio: e.target.value })
              }
              className="w-full rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setDentistForm({
                    ...dentistForm,
                    photo: e.target.files?.[0] || null,
                  })
                }
                className="text-xs"
              />
              <button
                type="submit"
                disabled={busy}
                className="rounded-full bg-[#1F2624] px-6 py-2.5 text-sm font-semibold text-[#FCFAF6] hover:bg-[#141918] disabled:opacity-50"
              >
                {busy ? "Saving..." : "Add Dentist"}
              </button>
            </div>
          </form>

          {dentistsQuery.loading ? (
            <LoadingState message="Loading dentists..." />
          ) : (
            <div className="space-y-3">
              {dentists.map((d) => (
                <div
                  key={d._id}
                  className="rounded-2xl border border-[#B99B72]/30 bg-white p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-semibold text-sm">{d.name}</p>
                    <p className="text-xs text-[#1F2624]/70">{d.designation}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAction(
                        () => adminApi.deleteDentist(d._id),
                        dentistsQuery.refetch
                      )
                    }
                    className="rounded-full border border-[#B99B72]/50 px-3.5 py-1.5 text-xs font-semibold hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===== 2. TREATMENTS & CATEGORIES TAB ===== */}
      {activeTab === "treatments" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateCategory}
            className="rounded-3xl border border-[#B99B72]/30 bg-white p-6 space-y-4"
          >
            <h2 className="text-lg font-semibold">Add Treatment Category</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Category Name (e.g. Orthodontics)"
                value={catForm.name}
                onChange={(e) =>
                  setCatForm({ ...catForm, name: e.target.value })
                }
                className="rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                placeholder="Code (e.g. D)"
                value={catForm.code}
                onChange={(e) =>
                  setCatForm({ ...catForm, code: e.target.value })
                }
                className="rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={busy}
                className="rounded-full bg-[#1F2624] px-5 py-2.5 text-sm font-semibold text-[#FCFAF6] hover:bg-[#141918] disabled:opacity-50"
              >
                Add Category
              </button>
            </div>
          </form>

          <form
            onSubmit={handleCreateTreatment}
            className="rounded-3xl border border-[#B99B72]/30 bg-white p-6 space-y-4"
          >
            <h2 className="text-lg font-semibold">Add Treatment</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Treatment Name"
                value={treatmentForm.name}
                onChange={(e) =>
                  setTreatmentForm({ ...treatmentForm, name: e.target.value })
                }
                className="rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
              />
              <select
                required
                value={treatmentForm.category}
                onChange={(e) =>
                  setTreatmentForm({
                    ...treatmentForm,
                    category: e.target.value,
                  })
                }
                className="rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
              >
                <option value="">Select Category *</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <input
              type="text"
              placeholder="Short Summary"
              value={treatmentForm.shortDescription}
              onChange={(e) =>
                setTreatmentForm({
                  ...treatmentForm,
                  shortDescription: e.target.value,
                })
              }
              className="w-full rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
            />

            <textarea
              rows="3"
              required
              placeholder="Full Description"
              value={treatmentForm.description}
              onChange={(e) =>
                setTreatmentForm({
                  ...treatmentForm,
                  description: e.target.value,
                })
              }
              className="w-full rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setTreatmentForm({
                      ...treatmentForm,
                      image: e.target.files?.[0] || null,
                    })
                  }
                  className="text-xs"
                />
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={treatmentForm.featured}
                    onChange={(e) =>
                      setTreatmentForm({
                        ...treatmentForm,
                        featured: e.target.checked,
                      })
                    }
                  />
                  Featured on Home
                </label>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="rounded-full bg-[#1F2624] px-6 py-2.5 text-sm font-semibold text-[#FCFAF6] hover:bg-[#141918] disabled:opacity-50"
              >
                Add Treatment
              </button>
            </div>
          </form>

          {treatmentsQuery.loading ? (
            <LoadingState message="Loading treatments..." />
          ) : (
            <div className="space-y-3">
              {treatments.map((t) => (
                <div
                  key={t._id}
                  className="rounded-2xl border border-[#B99B72]/30 bg-white p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-xs text-[#1F2624]/70">
                      {t.category?.name || t.categoryName || ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAction(
                        () => adminApi.deleteTreatment(t._id),
                        treatmentsQuery.refetch
                      )
                    }
                    className="rounded-full border border-[#B99B72]/50 px-3.5 py-1.5 text-xs font-semibold hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===== 3. SMILE GALLERY TAB ===== */}
      {activeTab === "gallery" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateGalleryCase}
            className="rounded-3xl border border-[#B99B72]/30 bg-white p-6 space-y-4"
          >
            <h2 className="text-lg font-semibold">Add Smile Gallery Case</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                type="text"
                required
                placeholder="Case Title"
                value={galleryForm.title}
                onChange={(e) =>
                  setGalleryForm({ ...galleryForm, title: e.target.value })
                }
                className="rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Category (e.g. Clear Aligners)"
                value={galleryForm.category}
                onChange={(e) =>
                  setGalleryForm({ ...galleryForm, category: e.target.value })
                }
                className="rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                placeholder="Duration (e.g. 6 Months)"
                value={galleryForm.duration}
                onChange={(e) =>
                  setGalleryForm({ ...galleryForm, duration: e.target.value })
                }
                className="rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
              />
            </div>

            <textarea
              rows="2"
              required
              placeholder="Clinical Case Description"
              value={galleryForm.description}
              onChange={(e) =>
                setGalleryForm({ ...galleryForm, description: e.target.value })
              }
              className="w-full rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <label className="space-y-1 block">
                <span className="font-semibold block">Before Image *</span>
                <input
                  type="file"
                  accept="image/*"
                  required
                  onChange={(e) =>
                    setGalleryForm({
                      ...galleryForm,
                      beforeImage: e.target.files?.[0] || null,
                    })
                  }
                />
              </label>
              <label className="space-y-1 block">
                <span className="font-semibold block">After Image *</span>
                <input
                  type="file"
                  accept="image/*"
                  required
                  onChange={(e) =>
                    setGalleryForm({
                      ...galleryForm,
                      afterImage: e.target.files?.[0] || null,
                    })
                  }
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={galleryForm.consentVerified}
                  onChange={(e) =>
                    setGalleryForm({
                      ...galleryForm,
                      consentVerified: e.target.checked,
                    })
                  }
                />
                Written Patient Consent Verified
              </label>
              <button
                type="submit"
                disabled={busy}
                className="rounded-full bg-[#1F2624] px-6 py-2.5 text-sm font-semibold text-[#FCFAF6] hover:bg-[#141918] disabled:opacity-50"
              >
                Add Case
              </button>
            </div>
          </form>

          {galleryQuery.loading ? (
            <LoadingState message="Loading gallery cases..." />
          ) : (
            <div className="space-y-3">
              {galleryCases.map((c) => (
                <div
                  key={c._id}
                  className="rounded-2xl border border-[#B99B72]/30 bg-white p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-semibold text-sm">
                      {c.title || c.category}
                    </p>
                    <p className="text-xs text-[#1F2624]/70">{c.category}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAction(
                        () => adminApi.deleteGalleryCase(c._id),
                        galleryQuery.refetch
                      )
                    }
                    className="rounded-full border border-[#B99B72]/50 px-3.5 py-1.5 text-xs font-semibold hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===== 4. BLOG TAB ===== */}
      {activeTab === "blog" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateBlogPost}
            className="rounded-3xl border border-[#B99B72]/30 bg-white p-6 space-y-4"
          >
            <h2 className="text-lg font-semibold">Publish Blog Article</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Article Title"
                value={blogForm.title}
                onChange={(e) =>
                  setBlogForm({ ...blogForm, title: e.target.value })
                }
                className="rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Category (e.g. Preventive Dentistry)"
                value={blogForm.category}
                onChange={(e) =>
                  setBlogForm({ ...blogForm, category: e.target.value })
                }
                className="rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                placeholder="Medical Reviewer (e.g. Dr. Ananya Sharma, MDS)"
                value={blogForm.reviewer}
                onChange={(e) =>
                  setBlogForm({ ...blogForm, reviewer: e.target.value })
                }
                className="rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                placeholder="Read Time (e.g. 4 min read)"
                value={blogForm.readTime}
                onChange={(e) =>
                  setBlogForm({ ...blogForm, readTime: e.target.value })
                }
                className="rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
              />
            </div>

            <input
              type="text"
              required
              placeholder="Short Excerpt"
              value={blogForm.excerpt}
              onChange={(e) =>
                setBlogForm({ ...blogForm, excerpt: e.target.value })
              }
              className="w-full rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
            />

            <textarea
              rows="5"
              required
              placeholder="Article Content"
              value={blogForm.content}
              onChange={(e) =>
                setBlogForm({ ...blogForm, content: e.target.value })
              }
              className="w-full rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setBlogForm({
                      ...blogForm,
                      coverImage: e.target.files?.[0] || null,
                    })
                  }
                  className="text-xs"
                />
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={blogForm.featured}
                    onChange={(e) =>
                      setBlogForm({ ...blogForm, featured: e.target.checked })
                    }
                  />
                  Featured Article
                </label>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="rounded-full bg-[#1F2624] px-6 py-2.5 text-sm font-semibold text-[#FCFAF6] hover:bg-[#141918] disabled:opacity-50"
              >
                Publish Article
              </button>
            </div>
          </form>

          {blogQuery.loading ? (
            <LoadingState message="Loading articles..." />
          ) : (
            <div className="space-y-3">
              {blogPosts.map((post) => (
                <div
                  key={post._id}
                  className="rounded-2xl border border-[#B99B72]/30 bg-white p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-semibold text-sm">{post.title}</p>
                    <p className="text-xs text-[#1F2624]/70">{post.category}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAction(
                        () => adminApi.deleteBlogPost(post._id),
                        blogQuery.refetch
                      )
                    }
                    className="rounded-full border border-[#B99B72]/50 px-3.5 py-1.5 text-xs font-semibold hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===== 5. FAQS TAB ===== */}
      {activeTab === "faqs" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateFaq}
            className="rounded-3xl border border-[#B99B72]/30 bg-white p-6 space-y-4"
          >
            <h2 className="text-lg font-semibold">Add FAQ</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Category (e.g. Payments, Emergency Dentistry)"
                value={faqForm.category}
                onChange={(e) =>
                  setFaqForm({ ...faqForm, category: e.target.value })
                }
                className="rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Question"
                value={faqForm.question}
                onChange={(e) =>
                  setFaqForm({ ...faqForm, question: e.target.value })
                }
                className="rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
              />
            </div>

            <textarea
              rows="3"
              required
              placeholder="Answer"
              value={faqForm.answer}
              onChange={(e) =>
                setFaqForm({ ...faqForm, answer: e.target.value })
              }
              className="w-full rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm"
            />

            <button
              type="submit"
              disabled={busy}
              className="rounded-full bg-[#1F2624] px-6 py-2.5 text-sm font-semibold text-[#FCFAF6] hover:bg-[#141918] disabled:opacity-50"
            >
              Add FAQ
            </button>
          </form>

          {faqsQuery.loading ? (
            <LoadingState message="Loading FAQs..." />
          ) : (
            <div className="space-y-3">
              {faqs.map((faq) => (
                <div
                  key={faq._id}
                  className="rounded-2xl border border-[#B99B72]/30 bg-white p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-semibold text-sm">{faq.question}</p>
                    <p className="text-xs text-[#1F2624]/70">{faq.category}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAction(
                        () => adminApi.deleteFaq(faq._id),
                        faqsQuery.refetch
                      )
                    }
                    className="rounded-full border border-[#B99B72]/50 px-3.5 py-1.5 text-xs font-semibold hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
