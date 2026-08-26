import api from "./api";

export const authService = {
  register: (payload) => api.post("/auth/register", payload),
  login: (payload) => api.post("/auth/login", payload),
  logout: () => api.post("/auth/logout"),
  currentUser: () => api.get("/auth/current-user"),
  changePassword: (payload) => api.post("/auth/change-password", payload),
  forgotPassword: (payload) => api.post("/auth/forgot-password", payload),
  resetPassword: (token, payload) =>
    api.post(`/auth/reset-password/${token}`, payload),
  resendVerification: () => api.post("/auth/resend-email-verification"),
  verifyEmail: (token) => api.get(`/auth/verify-email/${token}`),
};
