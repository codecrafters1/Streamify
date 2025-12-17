import mongoose from "mongoose"
import {Comment} from "../models/comment.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"
import { Video } from "../models/video.model.js"

const getVideoComments = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { page = 1, limit = 10 } = req.query;

  //1 Check if video exists
  const video = await Video.findById(videoId);
  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  //2 Build aggregation pipeline
  const pipeline = [
    { $match: { video: new mongoose.Types.ObjectId(videoId) } }, // filter by video
    { $sort: { createdAt: -1 } }, // newest first
    {
      $lookup: {
        from: "users",                
        localField: "owner",          
        foreignField: "_id",          
        as: "owner"
      }
    },
    { $unwind: "$owner" }, // flatten owner array
    {
      $project: {
        content: 1,
        createdAt: 1,
        updatedAt: 1,
        "owner._id": 1,
        "owner.userName": 1,
        "owner.avatar": 1
      }
    }
  ];

  const aggregate = Comment.aggregate(pipeline);

  //3  Paginate aggregation
  const options = {
    page: parseInt(page, 10),
    limit: parseInt(limit, 10)
  };

  const comments = await Comment.aggregatePaginate(aggregate, options);

  console.log("comments",comments)
  res.status(200).json(
    new ApiResponse(200, comments, "Fetched video comments successfully")
  );
});


const addComment = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { content } = req.body;

  if (!content?.trim()) {
    throw new ApiError(400, "Content is required");
  }

  const video = await Video.findById(videoId);
  if (!video) throw new ApiError(404, "Video not found");

  let comment = await Comment.create({
    content,
    video: videoId,
    owner: req.user._id,
  });

  comment = await comment.populate(
    "owner",
    "userName avatar fullName"
  );

  res.status(201).json(
    new ApiResponse(201, comment, "Comment added successfully")
  );
});



const updateComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const { content } = req.body;

  if (!content?.trim()) {
    throw new ApiError(400, "Content is required");
  }

  const comment = await Comment.findById(commentId);
  if (!comment) throw new ApiError(404, "Comment not found");

  
  if (!comment.owner.equals(req.user._id)) {
    throw new ApiError(401, "Unauthorized Access");
  }

  const updatedComment = await Comment.findByIdAndUpdate(
    commentId,
    { $set: { content } },
    { new: true, runValidators: true }
  );

  res.status(200).json(
    new ApiResponse(200, updatedComment, "Comment updated successfully")
  );
});


const deleteComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;

  const comment = await Comment.findById(commentId);
  if (!comment) throw new ApiError(404, "Comment not found");

  // Authorization check
  if (!comment.owner.equals(req.user._id)) {
    throw new ApiError(401, "Unauthorized Access");
  }

  await Comment.findByIdAndDelete(commentId);

  res.status(200).json(
    new ApiResponse(200, null, "Comment deleted successfully")
  );
});


export {
    getVideoComments, 
    addComment, 
    updateComment,
     deleteComment
    }