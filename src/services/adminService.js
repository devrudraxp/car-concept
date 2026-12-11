import api from "./api";

export const adminService = {
  async getStats() {
    const { data } = await api.get("/admin/stats");
    return data.stats;
  },
  async getUsers() {
    const { data } = await api.get("/admin/users");
    return data.users || [];
  },
  async updateUserRole(id, role) {
    const { data } = await api.patch(`/admin/users/${id}/role`, { role });
    return data.user;
  },

  async createCar(payload, imageFile = null) {
    if (imageFile) {
      const form = new FormData();
      Object.entries(payload).forEach(([k, v]) => {
        if (v !== undefined && v !== null) {
          form.append(k, Array.isArray(v) ? JSON.stringify(v) : String(v));
        }
      });
      form.append("image_file", imageFile);
      const { data } = await api.post("/cars", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data.car;
    }
    const { data } = await api.post("/cars", payload);
    return data.car;
  },

  async updateCar(id, payload, imageFile = null) {
    if (imageFile) {
      const form = new FormData();
      form.append("_method", "PUT");
      Object.entries(payload).forEach(([k, v]) => {
        if (v !== undefined && v !== null) {
          form.append(k, Array.isArray(v) ? JSON.stringify(v) : String(v));
        }
      });
      form.append("image_file", imageFile);
      const { data } = await api.post(`/cars/${id}`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data.car;
    }
    const { data } = await api.put(`/cars/${id}`, payload);
    return data.car;
  },

  async deleteCar(id) {
    const { data } = await api.delete(`/cars/${id}`);
    return data;
  },

  async createBrand(payload) {
    const { data } = await api.post("/brands", payload);
    return data.brand;
  },
  async updateBrand(id, payload) {
    const { data } = await api.put(`/brands/${id}`, payload);
    return data.brand;
  },
  async deleteBrand(id) {
    const { data } = await api.delete(`/brands/${id}`);
    return data;
  },

  async createCategory(payload) {
    const { data } = await api.post("/categories", payload);
    return data.category;
  },
  async updateCategory(id, payload) {
    const { data } = await api.put(`/categories/${id}`, payload);
    return data.category;
  },
  async deleteCategory(id) {
    const { data } = await api.delete(`/categories/${id}`);
    return data;
  },

  async getEnquiries() {
    const { data } = await api.get("/enquiries");
    return data.enquiries || [];
  },
  async updateEnquiryStatus(id, status) {
    const { data } = await api.patch(`/enquiries/${id}/status`, { status });
    return data.enquiry;
  },

  async getContactMessages() {
    const { data } = await api.get("/contact");
    return data.messages || [];
  },
  async updateContactStatus(id, status) {
    const { data } = await api.patch(`/contact/${id}/status`, { status });
    return data.message;
  },

  async getServiceEnquiries() {
    const { data } = await api.get("/services/enquiry");
    return data.serviceEnquiries || [];
  },
  async updateServiceEnquiryStatus(id, status) {
    const { data } = await api.patch(`/services/enquiry/${id}/status`, { status });
    return data.serviceEnquiry;
  },

  async updateTestimonial(id, isApproved) {
    const { data } = await api.patch(`/testimonials/${id}`, { is_approved: isApproved });
    return data.testimonial;
  },
  async deleteTestimonial(id) {
    const { data } = await api.delete(`/testimonials/${id}`);
    return data;
  },

  async getSubscribers() {
    const { data } = await api.get("/newsletter/subscribers");
    return data.subscribers || [];
  },
  async deleteSubscriber(id) {
    const { data } = await api.delete(`/newsletter/subscribers/${id}`);
    return data;
  },
};
