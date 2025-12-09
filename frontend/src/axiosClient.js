// src/axiosClient.js
import axios from "axios";

const axiosClient = axios.create({
  baseURL: "http://localhost:8000", // backend port
  withCredentials: true,            // for cookies/auth if needed
  headers: {
    "Content-Type": "application/json",
  },
});

export default axiosClient;
