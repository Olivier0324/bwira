import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:5000/api/v1",
});

// Automatically inject Bearer token into headers if logged in
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("bwira_token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;