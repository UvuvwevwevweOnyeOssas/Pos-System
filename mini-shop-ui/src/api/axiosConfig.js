import axios from 'axios';

// Create an axios instance pointing to your Spring Boot server
const api = axios.create({
    baseURL: 'http://192.168.100.31:8088/api/v1',
});

// This will automatically attach the JWT token to requests once the user is logged in
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;