import mongoose, {isValidObjectId} from "mongoose"
import {Like} from "../models/like.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"
import { Video } from "../models/video.model.js"
import { Tweet } from "../models/tweet.model.js"


const toggleVideoLike = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const userId = req.user._id;

  const video = await Video.findById(videoId);
  if (!video) throw new ApiError(404, "Video not found");

  const existingLike = await Like.findOne({ video: videoId, likedBy: userId });


  if (existingLike) {
    await existingLike.deleteOne();
  } else {
    await Like.create({ video: videoId, likedBy: userId });
  }

  res.status(200).json(
    new ApiResponse(200,{}, "Video like status toggled")
  );
});


const toggleCommentLike = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const userId = req.user._id;

  const comment = await Comment.findById(commentId);
  if (!comment) throw new ApiError(404, "Comment not found");

  const existingLike = await Like.findOne({ comment: commentId, likedBy: userId });

  if (existingLike) {
    await existingLike.deleteOne();
  } else {
    await Like.create({ comment: commentId, likedBy: userId });
  }

  res.status(200).json(
    new ApiResponse(200,null, "Comment like status toggled")
  );
});


const toggleTweetLike = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;
  const userId = req.user._id;

  const tweet = await Tweet.findById(tweetId);
  if (!tweet) throw new ApiError(404, "Tweet not found");

  const existingLike = await Like.findOne({ tweet: tweetId, likedBy: userId });

  if (existingLike) {
    await existingLike.deleteOne();
  } else {
    await Like.create({ tweet: tweetId, likedBy: userId });
  }
  res.status(200).json(
    new ApiResponse(200,null, "Tweet like status toggled")
  );
});


const getLikedVideos = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  // Find all likes by this user that reference videos
  const likes = await Like.find({ likedBy: userId, video: { $exists: true } })
                          .populate("video");

  const likedVideos = likes.map(like => like.video);

  res.status(200).json(
    new ApiResponse(200, likedVideos, "Fetched liked videos successfully")
  );
});


export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
}