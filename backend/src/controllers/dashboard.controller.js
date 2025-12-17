import mongoose from "mongoose"
import {Video} from "../models/video.model.js"
import {Subscription} from "../models/subscription.model.js"
import {Like} from "../models/like.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"
import { User } from "../models/user.model.js"

const getChannelStats = asyncHandler(async (req, res) => {
  const { channelId } = req.params;

  const channel = await User.findById(channelId);
  if (!channel) {
    throw new ApiError(404, "Channel not found");
  }

  const totalVideos = await Video.countDocuments({ owner: channelId });

  const viewsAgg = await Video.aggregate([
    { $match: { owner: new mongoose.Types.ObjectId(channelId) } },
    { $group: { _id: null, totalViews: { $sum: "$views" } } }
  ]);
  const totalViews = viewsAgg.length > 0 ? viewsAgg[0].totalViews : 0;

  const totalSubscribers = await Subscription.countDocuments({ channel: channelId });

  const videoIds = await Video.find({ owner: channelId }).distinct("_id");
  const totalLikes = await Like.countDocuments({ video: { $in: videoIds } });

  // Step 6: Return stats
  res.status(200).json(
    new ApiResponse(200, {
      totalVideos,
      totalViews,
      totalSubscribers,
      totalLikes
    }, "Channel stats fetched successfully")
  );
});


const getChannelVideos = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  const { page = 1, limit = 10 } = req.query;

  const channel = await User.findById(channelId);
  if (!channel) {
    throw new ApiError(404, "Channel not found");
  }

  const pipeline = [
    { $match: { owner: new mongoose.Types.ObjectId(channelId) } }, 
    { $sort: { createdAt: -1 } }, // newest first
    {
      $lookup: {
        from: "users",               
        localField: "owner",        
        foreignField: "_id",         
        as: "owner"
      }
    },
    { $unwind: "$owner" }, 
    {
      $project: {
        title: 1,
        description: 1,
        thumbnail: 1,
        duration: 1,
        createdAt: 1,
        "owner._id": 1,
        "owner.username": 1,
        "owner.avatar": 1
      }
    }
  ];

  const aggregate = Video.aggregate(pipeline);

  const options = {
    page: parseInt(page, 10),
    limit: parseInt(limit, 10)
  };

  const videos = await Video.aggregatePaginate(aggregate, options);

  res.status(200).json(
    new ApiResponse(200, videos, "Fetched channel videos successfully")
  );
});


export {
    getChannelStats, 
    getChannelVideos
    }