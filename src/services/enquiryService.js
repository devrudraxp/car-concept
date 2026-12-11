import api from "./api";

export const enquiryService = {
  async submitEnquiry(payload) {
    const { data } = await api.post("/enquiries", payload);
    return data;
  },

  async submitContact(payload) {
    const { data } = await api.post("/contact", payload);
    return data;
  },

  async submitServiceEnquiry(payload) {
    const { data } = await api.post("/services/enquiry", payload);
    return data;
  },

  async subscribeNewsletter(email) {
    const { data } = await api.post("/newsletter/subscribe", { email });
    return data;
  },

  async listMyEnquiries() {
    const { data } = await api.get("/enquiries");
    return data.enquiries || [];
  },
};
