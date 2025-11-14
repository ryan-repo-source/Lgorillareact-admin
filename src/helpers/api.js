import axios from "axios";

// const api = axios.create({
//   baseURL: process.env.REACT_APP_API_URI,
// });

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URI || 'http://localhost:3000',
});

const handleLogout = () => {
  localStorage.removeItem("user_data");
  localStorage.removeItem("accessToken");
  window.location.replace("/admin/login");
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error?.response?.data?.message;

    if (message === "Invalid or expired token.") {
      handleLogout();
    }

    return Promise.reject(error);
  }
);

export default api;
