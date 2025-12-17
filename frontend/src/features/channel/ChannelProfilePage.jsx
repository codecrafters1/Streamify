// src/features/channel/ChannelProfilePage.jsx
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

// lefted work correct the route param as channelId for clarity and api routes also add subscribe button functionality based on conddtion already subscribed or not 


export default function ChannelProfilePage() {
  const { channelId } = useParams(); // route will be /channel/:channelId
  const [channel, setChannel] = useState(null);
  const [stats, setStats] = useState(null);
  const [videos, setVideos] = useState([]);


const handleSubscribe = async () => {
  try {
    await axios.post(`/api/v1/subscriptions/c/${channel._id}`);

    setChannel(prev => ({
      ...prev,
      isSubscribed: !prev.isSubscribed
    }));

    setStats(prev => ({
      ...prev,
      totalSubscribers: prev.totalSubscribers + (channel.isSubscribed ? -1 : 1)
    }));

  } catch (err) {
    console.error("Error toggling subscription", err);
  }
};



  useEffect(() => {
    const fetchChannelData = async () => {
      try {
        // 1. Fetch channel profile (basic info)
        const profileRes = await axios.get(`/api/v1/users/c/${channelId}`);
        setChannel(profileRes.data.data);

        // 2. Fetch channel stats
        const statsRes = await axios.get(`/api/v1/dashboard/stats/${channelId}`);
        setStats(statsRes.data.data);

        // 3. Fetch channel videos
        const videosRes = await axios.get(`/api/v1/dashboard/videos/${channelId}`, {
          params: { page: 1, limit: 12 },
        });
        setVideos(videosRes.data.data.docs);
      } catch (err) {
        console.error("Error fetching channel data", err);
      }
    };

    fetchChannelData();
  }, [channelId]);

  if (!channel || !stats) return <p>Loading...</p>;

  return (
    <div className="p-6">
      {/* Channel header */}
      <div className="flex items-center space-x-4 mb-6">
        <img
          src={channel.avatar || "/default-avatar.png"}
          alt="channel avatar"
          className="w-16 h-16 rounded-full"
        />
        <div>
          <h2 className="text-2xl font-bold">{channel.fullName}</h2>
          <p className="text-gray-600">@{channel.userName}</p>

          {/* Stats from backend */}
          <div className="flex space-x-6 mt-2 text-sm text-gray-500">
            <span>{stats.totalSubscribers} subscribers</span>
            <span>{stats.totalVideos} videos</span>
            <span>{stats.totalViews} views</span>
            <span>{stats.totalLikes} likes</span>
          </div>
        </div>

       {/* Subscribe button */}
<button
  onClick={handleSubscribe}
  className={`ml-auto px-4 py-2 rounded ${
    channel.isSubscribed
      ? "bg-gray-400 text-white"
      : "bg-red-600 text-white hover:bg-red-700"
  }`}
>
  {channel.isSubscribed ? "Subscribed" : "Subscribe"}
</button>


      </div>

      {/* Channel videos */}
      <h3 className="text-xl font-bold mb-4">Videos</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {videos.map((video) => (
          <Link to={`/video/${video._id}`} key={video._id}>
            <img src={video.thumbnail} alt={video.title} className="w-full" />
            <h4 className="font-medium mt-2">{video.title}</h4>
            <p className="text-sm text-gray-600">{video.duration} mins</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
