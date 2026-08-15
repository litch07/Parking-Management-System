import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api', // Maps to the Express backend
  withCredentials: true, // Crucial for sending/receiving httpOnly cookies for JWT
  headers: {
    'Content-Type': 'application/json'
  }
});

// Optionally, add interceptors here later if we need global error handling (e.g., redirect to login on 401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If the API returns 401 Unauthorized, we might want to trigger a logout or redirect
    // We'll handle this at the AuthContext or component level for now, but this is where global hooks go.
    return Promise.reject(error);
  }
);

export default api;
