import api from "./api";

export const carService = {
  async list(params = {}) {
    const query = { ...params };
    if (Array.isArray(query.brands)) query.brands = query.brands.join(",");
    if (Array.isArray(query.bodyTypes)) query.bodyTypes = query.bodyTypes.join(",");
    if (Array.isArray(query.fuels)) query.fuels = query.fuels.join(",");
    const { data } = await api.get("/cars", { params: query });
    return data;
  },

  async get(idOrSlug) {
    const { data } = await api.get(`/cars/${encodeURIComponent(idOrSlug)}`);
    return data;
  },

  async getBrands() {
    const { data } = await api.get("/brands");
    return data.brands || [];
  },

  async getCategories() {
    const { data } = await api.get("/categories");
    return data.categories || [];
  },

  async getTestimonials(all = false) {
    const { data } = await api.get("/testimonials", { params: all ? { all: 1 } : {} });
    return data.testimonials || [];
  },

  async createTestimonial(payload) {
    const { data } = await api.post("/testimonials", payload);
    return data.testimonial;
  },
};
