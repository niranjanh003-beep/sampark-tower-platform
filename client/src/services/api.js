import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

// Login API
export const loginUser = (data) => API.post("/auth/login", data);

// Register API (we’ll use later)
export const registerUser = (data) => API.post("/auth/register", data);

export default API;
