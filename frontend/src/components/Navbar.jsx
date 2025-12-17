// src/components/Navbar.jsx
import { useSelector } from "react-redux";
import LogoutButton from "./logoutButton.jsx";
import { Link, useNavigate } from "react-router-dom";
import SearchBar from "./SearchBar.jsx";

export default function Navbar() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const handleAvatarClick = () => {
    if (!user?._id) return;
    navigate(`/dashboard/${user._id}`);
  };

  return (
    <nav className="flex items-center justify-between p-4 bg-gray-800 text-white">
      {/* Left: Logo */}
      <Link to="/" className="text-xl font-bold">
        Streamify
      </Link>

      {/* Center: SearchBar */}
      <div className="flex-grow px-4 max-w-xl">
        <SearchBar />
      </div>

      {/* Right: Actions */}
      <div className="flex items-center space-x-4">
        {isAuthenticated ? (
          <>
            {/* Upload icon */}
            <Link to="/upload" title="Upload Video">
              📹
            </Link>

            {/* Notifications bell */}
            <button title="Notifications">🔔</button>

            {/* Profile avatar (CLICK → DASHBOARD) */}
            <img
              src={user?.avatar || "/default-avatar.png"}
              alt="profile"
              onClick={handleAvatarClick}
              className="w-8 h-8 rounded-full cursor-pointer border"
            />

            {/* Logout */}
            <LogoutButton />
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup">Signup</Link>
          </>
        )}
      </div>
    </nav>
  );
}
