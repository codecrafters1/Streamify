import { Link } from "react-router-dom";

export default function Sidebar() {
  return (
    <aside className="w-60 bg-gray-900 text-white h-screen p-4 hidden md:block">
      <nav className="space-y-4">
        <Link to="/" className="flex items-center space-x-2 hover:text-blue-400">
          <span>Home</span>
        </Link>

        <Link to="/subscriptions" className="flex items-center space-x-2 hover:text-blue-400">
          <span>Subscriptions</span>
        </Link>

        {/* <Link to="/library" className="flex items-center space-x-2 hover:text-blue-400">
          <span>Library</span>
        </Link> */}

        <Link to="/history" className="flex items-center space-x-2 hover:text-blue-400">
          <span>History</span>
        </Link>

        <Link to="/upload" className="flex items-center space-x-2 hover:text-blue-400">
          <span>Upload</span>
        </Link>
      </nav>
    </aside>
  );
}
