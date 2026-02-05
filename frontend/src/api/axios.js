import axios from 'axios';

const api = axios.create({
    baseURL: '/api/v1', // Proxied to localhost:5000/api/v1
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor: Attach Token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor: Handle 401 (Logout)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response) {
            if (error.response.status === 401) {
                // Token expired or invalid
                if (window.location.pathname !== '/login') {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    window.location.href = '/login';
                }
            } else if (error.response.status === 403) {
                // Access Denied - Emit event for UI handling
                const friendlyMessage = error.response.data.friendlyMessage || "Accès refusé. Vous n'avez pas les droits nécessaires.";
                const event = new CustomEvent('access-denied', { detail: friendlyMessage });
                window.dispatchEvent(event);
            }
        }
        return Promise.reject(error);
    }
);

export default api;
