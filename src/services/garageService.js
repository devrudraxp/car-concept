import api from "./api";

export const garageService = {
  async getWishlist() {
    const { data } = await api.get("/wishlist");
    return data;
  },
  async addWishlist(slugOrId) {
    const { data } = await api.post("/wishlist", { slug: slugOrId });
    return data;
  },
  async removeWishlist(slugOrId) {
    const { data } = await api.delete(`/wishlist/${encodeURIComponent(slugOrId)}`);
    return data;
  },

  async getCompare() {
    const { data } = await api.get("/compare");
    return data;
  },
  async addCompare(slugOrId) {
    const { data } = await api.post("/compare", { slug: slugOrId });
    return data;
  },
  async removeCompare(slugOrId) {
    const { data } = await api.delete(`/compare/${encodeURIComponent(slugOrId)}`);
    return data;
  },
  async clearCompare() {
    const { data } = await api.delete("/compare");
    return data;
  },

  async getRecentlyViewed() {
    const { data } = await api.get("/recently-viewed");
    return data;
  },
  async addRecentlyViewed(slugOrId) {
    const { data } = await api.post("/recently-viewed", { slug: slugOrId });
    return data;
  },
  async clearRecentlyViewed() {
    const { data } = await api.delete("/recently-viewed");
    return data;
  },
};
