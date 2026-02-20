import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

export const adminLogin = async (email, password) => {
  const res = await API.post("/admin/auth/login", { email, password });
  return res.data;
};
