import { apiRequest } from "./client";

export const authApi = {
  login: (credentials) =>
    apiRequest("/auth/login", { method: "POST", body: credentials }),

  logout: () =>
    apiRequest("/auth/logout", { method: "POST" }),

  getMe: () =>
    apiRequest("/auth/me"),

  changePassword: (data) =>
    apiRequest("/auth/change-password", { method: "PATCH", body: data }),

  forgotPassword: (email) =>
    apiRequest("/auth/forgot-password", { method: "POST", body: { email } }),

  resetPassword: (token, password) =>
    apiRequest(`/auth/reset-password/${token}`, {
      method: "POST",
      body: { password },
    }),
};
