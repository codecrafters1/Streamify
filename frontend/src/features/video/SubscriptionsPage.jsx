import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function SubscriptionsPage() {
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubscriptions = async () => {
      try {
        //backend gets user from JWT
        const res = await axios.get(
          `/api/v1/subscriptions/u/me`
        );
       console.log(res.data.data);
        setChannels(res.data.data);
      } catch (error) {
        console.error("Error fetching subscriptions", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSubscriptions();
  }, []);

  if (loading) return <p className="p-4">Loading subscriptions...</p>;

  if (!channels.length)
    return <p className="p-4">No subscriptions yet</p>;

  return (
    <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
      {channels.map((sub) => (
        <Link
          key={sub._id}
          to={`/channel/${sub.channel._id}`}
          className="flex items-center space-x-4 bg-white shadow p-3 rounded hover:shadow-lg transition"
        >
          <img
            src={sub.channel.avatar || "/default-avatar.png"}
            alt={sub.channel.userName}
            className="w-14 h-14 rounded-full object-cover"
          />
          <div>
            <h3 className="font-semibold text-lg">
              @{sub.channel.userName}
            </h3>
          </div>
        </Link>
      ))}
    </div>
  );
}
