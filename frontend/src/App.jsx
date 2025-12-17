import Navbar from "./components/Navbar.jsx";
import Sidebar from "./components/Sidebar.jsx";
import { Routes, Route } from "react-router-dom";
import HomePage from "./features/video/HomePage.jsx";
import SearchPage from "./features/video/SearchPage.jsx";
import SingleVideoPage from "./features/video/SingleVideoPage.jsx";
import LoginPage from "./features/auth/LoginPage.jsx";
import SignupPage from "./features/auth/SignupPage.jsx";
import UploadPage from "./features/video/UploadPage.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import SubscriptionsPage from "./features/video/SubscriptionsPage.jsx";
import LibraryPage from "./features/video/LibraryPage.jsx";
import HistoryPage from "./features/video/HistoryPage.jsx"; 
import ChannelProfilePage from "./features/channel/ChannelProfilePage.jsx";
import AuthLayout from "./layout/AuthLayout.jsx";
import useAuthRestore from "./hooks/useAuthRestore.js";
import CreatorDashboard from "./features/Dashboard/CreatorDashboard.jsx";
function App() {
  useAuthRestore();

  return (
    <div className="flex flex-col h-screen">
      <Navbar />
      <div className="flex flex-grow">
        <Sidebar />
        <main className="flex-grow bg-gray-100 overflow-y-auto">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<SearchPage />} />


            {/* Protected */}
            <Route element={<ProtectedRoute />}>
              <Route path="/upload" element={<UploadPage />} />
              <Route path="/dashboard/:channelId" element={<CreatorDashboard />} />
              <Route path="/subscriptions" element={<SubscriptionsPage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/video/:videoId" element={<SingleVideoPage />} />
              <Route path="/channel/:channelId" element={<ChannelProfilePage />} />
            </Route>

            {/* Auth pages */}
           
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
            
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
