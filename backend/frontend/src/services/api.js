import axios from "axios";

// Configurable per environment via VITE_API_URL (falls back to local dev),
// instead of a hard-coded localhost URL that would silently break in
// staging/production builds.
const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1",
});

// Automatically attach JWT token to every request
API.interceptors.request.use((config) => {

    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;

});

export default API;