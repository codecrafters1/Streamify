import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

export default function SingleVideoPage() {
  const { videoId } = useParams();
  const [video, setVideo] = useState(null);
  const [recommended, setRecommended] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState([]);
  const [channel, setChannel] = useState({});
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);

const handleLike = async () => {
  try {
    await axios.post(`/api/v1/likes/toggle/v/${video._id}`);

    setLiked(prev => !prev);
    setLikesCount(prev => prev + (liked ? -1 : 1));
  } catch (err) {
    console.error("Error liking video", err);
  }
};

const handleSubscribe = async () => {
    try {
      await axios.post(`/api/v1/subscriptions/c/${video.owner._id}`);

   
      setChannel(prev => ({
        ...prev,
        isSubscribed: !prev.isSubscribed,
        subscribersCount: prev.isSubscribed ? prev.subscribersCount - 1 : prev.subscribersCount + 1
      }));

    } catch (err) {
      console.error("Error toggling subscription", err);
    }
  };


const handleAddComment = async (e) => {
  e.preventDefault();
  if (!commentText.trim()) return;

  try {
    const res = await axios.post(`/api/v1/comments/${video._id}`, {
      content: commentText,
    });

    setComments(prev => [res.data.data, ...prev]);
    setCommentText("");
  } catch (err) {
    console.error("Error adding comment", err);
  }
};

  useEffect(() => {
    const fetchVideo = async () => {
      const res = await axios.get(`/api/v1/videos/${videoId}`);
      setVideo(res.data.data);
      setLiked(res.data.data.isLiked);
      setLikesCount(res.data.data.likesCount);


      const recRes = await axios.get("/api/v1/videos", {
        params: { limit: 6, sortBy: "createdAt", sortType: "desc" },
      });
      setRecommended(recRes.data.data.docs);

      const comRes = await axios.get(`/api/v1/comments/${videoId}`);
      setComments(comRes.data.data.docs);

      const profileRes = await axios.get(`/api/v1/users/c/${res.data.data.owner._id}`);
      setChannel(profileRes.data.data);
      

    };
    fetchVideo();
  }, [videoId]);

  if (!video) return <p>Loading...</p>;

  return (
    <div className="flex flex-col lg:flex-row p-4 gap-6">
      {/* Left: Video player + details */}
      <div className="flex-1">
        <video src={video.videoFile} controls className="w-full rounded shadow" />
        <h2 className="text-2xl font-bold mt-4">{video.title}</h2>
        <p className="text-gray-700 mt-2">{video.description}</p>

        {/* Channel Profile Section */}
        
        <div className="mt-4 flex items-center justify-between border-t pt-4">
          <Link to={`/channel/${video.owner?._id}`} className="flex items-center space-x-3">
          
            <img
              src={video.owner?.avatar || "/default-avatar.png"}
              alt="channel avatar"
              className="w-12 h-12 rounded-full"
            />
            <div>
              <p className="font-bold">@{video.owner?.userName}</p>
               <p className="text-sm text-gray-500">{video.owner?.fullName}</p>
            </div>
          </Link>
          <p className="text-sm text-gray-500">
  {channel?.subscribersCount} subscribers
</p>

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

        {/* Likes/Dislikes */}
        <button
  onClick={handleLike}
  className={`px-3 py-1 rounded ${
    liked ? "bg-blue-600 text-white" : "bg-gray-200"
  }`}
>
  👍 {likesCount}
</button>


        {/* Comments */}
        <div className="mt-6">
          <h3 className="text-lg font-bold mb-2">Comments</h3>
         <form onSubmit={handleAddComment} className="mb-4 flex space-x-2">
  <input
    type="text"
    value={commentText}
    onChange={(e) => setCommentText(e.target.value)}
    placeholder="Add a comment..."
    className="flex-grow border px-3 py-2 rounded"
  />
  <button className="bg-blue-600 text-white px-4 py-2 rounded">
    Post
  </button>
</form>

         <div className="space-y-4">
  {comments.map((c) => (
    <div key={c._id} className="flex items-start space-x-3 border-b pb-3">
      
      {/* Avatar */}
      <img
        src={c.owner?.avatar || "/default-avatar.png"}
        alt={c.owner?.userName}
        className="w-10 h-10 rounded-full object-cover"
      />

      {/* Comment content */}
      <div>
        <p className="font-semibold text-sm">
          @{c.owner?.userName}
        </p>
        <p className="text-gray-700 text-sm mt-1">
          {c.content}
        </p>
      </div>

    </div>
  ))}
</div>

        </div>
      </div>

      {/* Right: Recommended videos */}
      <div className="w-full lg:w-80">
        <h3 className="text-lg font-bold mb-2">Recommended</h3>
        <div className="space-y-4">
          {recommended.map((v) => (
            <Link
              to={`/video/${v._id}`}
              key={v._id}
              className="flex space-x-2 hover:bg-gray-100 p-2 rounded"
            >
              <img
                src={v.thumbnail}
                alt={v.title}
                className="w-24 h-16 object-cover rounded"
              />
              <div>
                <p className="font-medium line-clamp-2">{v.title}</p>
                <p className="text-sm text-gray-600">{v.owner?.fullName}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
