import axios from "axios";

let csrfToken = "";

export function setCsrfToken(token) {
  csrfToken = token || "";
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const method = (config.method || "get").toUpperCase();
  if (csrfToken && !["GET", "HEAD", "OPTIONS"].includes(method)) {
    config.headers["X-CSRF-Token"] = csrfToken;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const serverMessage = error?.response?.data?.error;
    if (typeof serverMessage === "string" && serverMessage.trim() !== "") {
      return Promise.reject(new Error(serverMessage));
    }

    // No JSON error body means the request never reached the PHP API
    // (static host / wrong base URL), so surface the likely cause
    // instead of Axios's bare "Request failed with status code …".
    const status = error?.response?.status;
    if (status === 405) {
      return Promise.reject(
        new Error(
          "The API server rejected this request before it arrived (405 Method Not Allowed). " +
            "Point the frontend at the PHP backend: on Vercel either set VITE_API_URL to your backend /api URL or update the /api proxy host in vercel.json, then redeploy. " +
            "Locally, start the backend (run-backend.ps1) and use npm run dev (or npm run preview)."
        )
      );
    }
    if (status === 500) {
      return Promise.reject(
        new Error(
          "The API server returned a 500 error without details — the PHP backend is usually down or crashed, so the request never reached it. " +
            "Locally: start the backend with .\\run-backend.ps1 (then check backend/storage/logs/app.log). " +
            "On Vercel: confirm vercel.json proxies /api to your Render backend, push, and redeploy."
        )
      );
    }
    if (status === 404 || status === 502 || status === 503) {
      return Promise.reject(
        new Error(
          "Cannot reach the API server at the configured base URL. " +
            "Check VITE_API_URL points at the running PHP backend (locally: http://localhost:8000 via the Vite proxy on :5173)."
        )
      );
    }
    if (!error?.response) {
      return Promise.reject(
        new Error(
          "Cannot reach the API server. Make sure the PHP backend is running (locally: .\\run-backend.ps1, then npm run dev)."
        )
      );
    }

    const message =
      error?.message ||
      "Unable to complete the request. Please try again.";
    return Promise.reject(new Error(message));
  }
);

export default api;
