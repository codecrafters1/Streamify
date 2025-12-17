import { useDispatch } from "react-redux";
import { logout as logoutAction } from "../store/authSlice.js";
import { logout as logoutApi } from "../features/auth/authApi.js";
import { useNavigate } from "react-router-dom";

export default function LogoutButton() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const handleLogout =async () => {
    try {
          await logoutApi();
          dispatch(logoutAction());
          navigate("/");
        } catch (err) {
          console.log("logout failed", err.message);
        }
  };

  return (
    <button
      onClick={handleLogout}
      className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
    >
      Logout
    </button>
  );
}
