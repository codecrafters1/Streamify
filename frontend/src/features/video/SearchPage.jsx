import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { Link } from "react-router-dom";

export default function SearchPage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const location = useLocation();
  const query = new URLSearchParams(location.search).get("query");
  console.log("query ", query)
  useEffect(() => {
    const fetchVideos = async () => {
      setLoading(true);
      try {
        const res = await axios.get("/api/v1/videos", {
          params: { query, page: 1, limit: 20 }
        });
        console.log(res.data.data.docs)
        setVideos(res.data.data.docs);
      } catch (err) {
        setError("Failed to fetch search results");
      } finally {
        setLoading(false);
      }
    };
    if (query) fetchVideos();
  }, [query]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
      {videos.map((video) => (
           <Link
        key={video._id}
        to={`/video/${video._id}`}
        className="bg-white shadow rounded p-2 hover:shadow-lg transition"
      >
        <img
          src={video.thumbnail}
          alt={video.title}
          className="w-full rounded"
        />
        <h3 className="font-bold mt-2">{video.title}</h3>
        <p className="text-sm text-gray-600">{video.description}</p>
      </Link>
      ))}
    </div>
  );
}
