import axios from "axios";

const axiosClient = axios.create({
  withCredentials: true, // cookies
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error);
  }
);

export default axiosClient;
