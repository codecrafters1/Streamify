import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

export default function AuthLayout({ children }) {
  const { isAuthenticated } = useSelector((state) => state.auth);


  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-6 bg-white rounded shadow">
        {children}
      </div>
    </div>
  );
}
