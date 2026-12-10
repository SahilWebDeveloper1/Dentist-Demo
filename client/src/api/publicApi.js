import { apiRequest, buildQuery } from "./client";

export const publicApi = {
  getClinicSettings: () => apiRequest("/settings"),
  getFaqs: (params) => apiRequest(`/faqs${buildQuery(params)}`),
  submitContact: (data) =>
    apiRequest("/contact", { method: "POST", body: data }),

  getDentists: (params) => apiRequest(`/dentists${buildQuery(params)}`),
  getDentistBySlug: (slug) => apiRequest(`/dentists/${slug}`),

  getTreatmentCategories: () => apiRequest("/treatments/categories"),
  getTreatments: (params) => apiRequest(`/treatments${buildQuery(params)}`),
  getTreatmentBySlug: (slug) => apiRequest(`/treatments/${slug}`),

  getGalleryCases: (params) => apiRequest(`/gallery${buildQuery(params)}`),

  getReviews: (params) => apiRequest(`/reviews${buildQuery(params)}`),
  submitReview: (data) =>
    apiRequest("/reviews", { method: "POST", body: data }),

  bookAppointment: (data) =>
    apiRequest("/appointments", { method: "POST", body: data }),

  getBlogPosts: (params) => apiRequest(`/blog${buildQuery(params)}`),
  getBlogPostBySlug: (slug) => apiRequest(`/blog/${slug}`),
};
