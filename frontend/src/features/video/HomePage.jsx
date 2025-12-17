import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../../lib/axiosClient";

export default function HomePage() {
  const [videos, setVideos] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(6); 
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchVideos = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await axiosClient.get("/api/v1/videos", {
        params: { page, limit, sortBy: "createdAt", sortType: "desc" },
      });

      const { docs, totalPages } = res.data.data;
      setVideos(docs);              
      setTotalPages(totalPages);    
    } catch (e) {
      setError("Failed to fetch videos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, [page, limit]); 
  return (
    <div className="p-4">
      {error && <p className="text-red-600">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {videos.map((video) => (
          <Link
            to={`/video/${video._id}`}
            key={video._id}
            className="bg-white shadow rounded overflow-hidden"
          >
            <img src={video.thumbnail} alt={video.title} className="w-full" />
            <div className="p-2">
              <h3 className="font-bold line-clamp-2">{video.title}</h3>
              <p className="text-sm text-gray-600">{video.owner?.fullName}</p>
            </div>
          </Link>
        ))}
      </div>

      
      <div className="flex justify-center mt-6 space-x-2">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            onClick={() => setPage(p)}
            disabled={loading}
            className={`px-3 py-1 rounded ${
              page === p
                ? "bg-gray-900 text-white"
                : "bg-gray-300 text-gray-800 hover:bg-gray-400"
            }`}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}
