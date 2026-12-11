import api, { setCsrfToken } from "./api";

export const authService = {
  async register(payload) {
    const { data } = await api.post("/auth/register", payload);
    if (data.csrfToken) setCsrfToken(data.csrfToken);
    return data;
  },

  async login(payload) {
    const { data } = await api.post("/auth/login", payload);
    if (data.csrfToken) setCsrfToken(data.csrfToken);
    return data;
  },

  async me() {
    const { data } = await api.get("/auth/me");
    if (data.csrfToken) setCsrfToken(data.csrfToken);
    return data;
  },

  async logout() {
    const { data } = await api.post("/auth/logout");
    setCsrfToken("");
    return data;
  },
};
