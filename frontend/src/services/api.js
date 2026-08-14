import axios from "axios";

const api = axios.create({
    baseURL: "https://palmistry-tarot-backend.onrender.com"
});
// Attach the logged-in user's token to every request automatically.
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// If the backend ever says the token is invalid/expired, force a fresh login
// instead of leaving the user stuck on a broken page.
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem("user");
            localStorage.removeItem("token");
            window.location.href = "/login";
        }
        return Promise.reject(error);
    }
);

export default api;