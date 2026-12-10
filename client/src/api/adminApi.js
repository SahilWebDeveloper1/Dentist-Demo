import { apiRequest, buildQuery } from "./client";

export function buildFormData(data = {}, files = {}) {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (typeof value === "object") {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, String(value));
    }
  });

  Object.entries(files).forEach(([fieldName, file]) => {
    if (file instanceof File) {
      formData.append(fieldName, file);
    }
  });

  return formData;
}

export const adminApi = {
  getAppointments: (params) =>
    apiRequest(`/appointments${buildQuery(params)}`),
  updateAppointmentStatus: (id, data) =>
    apiRequest(`/appointments/${id}/status`, { method: "PATCH", body: data }),

  createDentist: (data, imageFile) =>
    apiRequest("/dentists", {
      method: "POST",
      body: buildFormData(data, { image: imageFile }),
    }),
  updateDentist: (id, data, imageFile) =>
    apiRequest(`/dentists/${id}`, {
      method: "PATCH",
      body: buildFormData(data, { image: imageFile }),
    }),
  deleteDentist: (id) =>
    apiRequest(`/dentists/${id}`, { method: "DELETE" }),

  createCategory: (data) =>
    apiRequest("/treatments/categories", { method: "POST", body: data }),
  updateCategory: (id, data) =>
    apiRequest(`/treatments/categories/${id}`, { method: "PATCH", body: data }),
  deleteCategory: (id) =>
    apiRequest(`/treatments/categories/${id}`, { method: "DELETE" }),

  createTreatment: (data, imageFile) =>
    apiRequest("/treatments", {
      method: "POST",
      body: buildFormData(data, { image: imageFile }),
    }),
  updateTreatment: (id, data, imageFile) =>
    apiRequest(`/treatments/${id}`, {
      method: "PATCH",
      body: buildFormData(data, { image: imageFile }),
    }),
  deleteTreatment: (id) =>
    apiRequest(`/treatments/${id}`, { method: "DELETE" }),

  createGalleryCase: (data, { beforeImage, afterImage }) =>
    apiRequest("/gallery", {
      method: "POST",
      body: buildFormData(data, { beforeImage, afterImage }),
    }),
  updateGalleryCase: (id, data, { beforeImage, afterImage } = {}) =>
    apiRequest(`/gallery/${id}`, {
      method: "PATCH",
      body: buildFormData(data, { beforeImage, afterImage }),
    }),
  deleteGalleryCase: (id) =>
    apiRequest(`/gallery/${id}`, { method: "DELETE" }),

  getAllReviews: (params) =>
    apiRequest(`/reviews/admin${buildQuery(params)}`),
  moderateReview: (id, data) =>
    apiRequest(`/reviews/${id}/moderate`, { method: "PATCH", body: data }),
  deleteReview: (id) =>
    apiRequest(`/reviews/${id}`, { method: "DELETE" }),

  createBlogPost: (data, coverImage) =>
    apiRequest("/blog", {
      method: "POST",
      body: buildFormData(data, { coverImage }),
    }),
  updateBlogPost: (id, data, coverImage) =>
    apiRequest(`/blog/${id}`, {
      method: "PATCH",
      body: buildFormData(data, { coverImage }),
    }),
  deleteBlogPost: (id) =>
    apiRequest(`/blog/${id}`, { method: "DELETE" }),

  getContactMessages: (params) =>
    apiRequest(`/clinic/contact${buildQuery(params)}`),
  updateContactMessage: (id, data) =>
    apiRequest(`/clinic/contact/${id}`, { method: "PATCH", body: data }),
  createFaq: (data) =>
    apiRequest("/clinic/faqs", { method: "POST", body: data }),
  updateFaq: (id, data) =>
    apiRequest(`/clinic/faqs/${id}`, { method: "PATCH", body: data }),
  deleteFaq: (id) =>
    apiRequest(`/clinic/faqs/${id}`, { method: "DELETE" }),
  updateClinicSettings: (data) =>
    apiRequest("/clinic/settings", { method: "PATCH", body: data }),
};
