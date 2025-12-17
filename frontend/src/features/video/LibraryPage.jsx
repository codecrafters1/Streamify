import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function LibraryPage() {
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    const fetchLibrary = async () => {
      const res = await axios.get("/api/v1/videos?filter=library");
      setVideos(res.data.data.docs);
    };
    fetchLibrary();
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
