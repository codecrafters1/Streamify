import axiosClient from "../../lib/axiosClient.js";

// Login user
export const login = async (credentials) => {
  const res = await axiosClient.post("/api/v1/users/login", credentials, {
    withCredentials: true, // ensures cookies are sent/received
  });
  console.log("API login response:", res.data.data);
  return res.data.data; 
};

// Signup user
export const signup = async (credentials) => {
  const res = await axiosClient.post("/api/v1/users/register", credentials, {
    withCredentials: true,
  });
  console.log("API response:", res.data.data);
  return res.data.data; 
};

// Logout user
export const logout = async () => {
  const res = await axiosClient.post("/api/v1/users/logout", {}, {
    withCredentials: true,
  });
  console.log("API response:", res.data.data);
  return res.data.data; 
};

// Check current session
export const getCurrentUser = async () => {
  const res = await axiosClient.get("/api/v1/users/current-user", {
    withCredentials: true,
  });
  console.log("API response:", res.data.data);
  return res.data.data;  // returns user info if cookie is valid
};
