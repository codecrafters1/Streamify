import { useEffect } from "react";
import { useDispatch } from "react-redux";
import axiosClient from "../lib/axiosClient";
import { loginSuccess, logout } from "../store/authSlice";

export default function useAuthRestore() {
  const dispatch = useDispatch();

  useEffect(() => {
    const restoreUser = async () => {
      try {
        const res = await axiosClient.get("/api/v1/users/current-user");
        dispatch(loginSuccess(res.data.data));
      } catch (err) {
        dispatch(logout());
      }
    };

    restoreUser();
  }, [dispatch]);
}
