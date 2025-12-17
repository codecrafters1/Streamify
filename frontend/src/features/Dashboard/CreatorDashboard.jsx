import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axiosClient from "../../lib/axiosClient.js";

export default function CreatorDashboard() {
  const { channelId } = useParams();

  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        // current user (avatar + coverImage)
        const userRes = await axiosClient.get("/api/v1/users/current-user");
        setUser(userRes.data.data);

        // stats
        const statsRes = await axiosClient.get(
          `/api/v1/dashboard/stats/${channelId}`
        );
        setStats(statsRes.data.data);

        // videos
        const videosRes = await axiosClient.get(
          `/api/v1/dashboard/videos/${channelId}`,
          { params: { page: 1, limit: 12 } }
        );
        setVideos(videosRes.data.data.docs);
      } catch (err) {
        console.error("Dashboard error", err);
      }
    };

    fetchDashboard();
  }, [channelId]);

  if (!user || !stats) return <p className="p-6">Loading dashboard...</p>;

  return (
    <div className="w-full">
      {/* Cover Image */}
      <div className="h-56 w-full bg-gray-300 relative">
        <img
          src={user.coverImage || "/default-cover.jpg"}
          alt="cover"
          className="w-full h-full object-cover"
        />

        {/* Avatar */}
        <img
          src={user.avatar || "/default-avatar.png"}
          alt="avatar"
          className="w-28 h-28 rounded-full border-4 border-white absolute -bottom-14 left-10 bg-white"
        />
      </div>

      {/* Profile Info */}
      <div className="mt-16 px-10">
        <h2 className="text-2xl font-bold">{user.fullName}</h2>
        <p className="text-gray-600">@{user.userName}</p>

        {/* Stats */}
        <div className="flex gap-8 mt-4 text-sm text-gray-700">
          <span><b>{stats.totalSubscribers}</b> Subscribers</span>
          <span><b>{stats.totalVideos}</b> Videos</span>
          <span><b>{stats.totalViews}</b> Views</span>
          <span><b>{stats.totalLikes}</b> Likes</span>
        </div>
      </div>

      {/* Videos */}
      <div className="px-10 mt-10">
        <h3 className="text-xl font-bold mb-4">Your Videos</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {videos.map((video) => (
            <Link to={`/video/${video._id}`} key={video._id}>
              <img
                src={video.thumbnail}
                alt={video.title}
                className="w-full rounded"
              />
              <h4 className="font-medium mt-2">{video.title}</h4>
              <p className="text-sm text-gray-500">
                {new Date(video.createdAt).toLocaleDateString()}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
