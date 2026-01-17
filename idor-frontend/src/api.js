import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
});

api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem("user"));
  if (user && user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const isLoginRequest = error.config.url.includes("/users/login");
      if (error.response.status === 401 && !isLoginRequest) {
        localStorage.removeItem("user");
        window.location.replace("/login");
      } else if (error.response.status === 403) {
        alert("You do not have permission to perform this action!");
      }
    } else {
      console.error("Server not available");
    }
    return Promise.reject(error);
  }
);

export default api;
