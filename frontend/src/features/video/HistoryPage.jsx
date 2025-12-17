// src/features/video/HistoryPage.jsx
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function HistoryPage() {
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    const fetchHistory = async () => {
      const res = await axios.get("/api/v1/users/history");
      console.log(res.data.data);
      setVideos(res.data.data);
    };
    fetchHistory();
  }, []);

  return (
    <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
      {videos.map((video) => (
        <Link to={`/video/${video._id}`} key={video._id}>
          <img src={video.thumbnail} alt={video.title} className="w-full" />
          <h3 className="font-bold mt-2">{video.title}</h3>
        </Link>
      ))}
    </div>
  );
}
