import mongoose, {isValidObjectId} from "mongoose"
import {Video} from "../models/video.model.js"
import {User} from "../models/user.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"
import {uploadOnCloudinary} from "../utils/cloudinary.js"
import { Playlist } from "../models/playlist.model.js"
import { Like } from "../models/like.model.js"
import { Comment } from "../models/comment.model.js"

const getAllVideos = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, query, sortBy = "createdAt", sortType = "desc", userId } = req.query;

  // Build aggregation pipeline
  const pipeline = [
    { $match: { isPublished: true } }
  ];

  if (query) {
    pipeline.push({
      $match: { title: { $regex: query, $options: "i" } }
    });
  }

  if (userId) {
    pipeline.push({
      $match: { owner: new mongoose.Types.ObjectId(userId) }
    });
  }

  pipeline.push({
    $sort: { [sortBy]: sortType === "asc" ? 1 : -1 }
  });

  const options = {
    page: Number(page),
    limit: Number(limit)
  };

  const aggregate = Video.aggregate(pipeline);
  const result = await Video.aggregatePaginate(aggregate, options);

  return res.status(200).json(
    new ApiResponse(200, result, "Videos fetched successfully")
  );
});


const publishAVideo = asyncHandler(async (req, res) => {
    // TODO: get video, upload to cloudinary, create video
    // validate inputs
    // get user from req.user call db and validate user
    // get video and thumbail localpath and upload cloudinary,validate
    // create user in db check success and return response
    

    const { title, description} = req.body

    if(!(title && description)){
        throw new ApiError(400,"title and description is required")
    }
     
    const user = await User.findById(req.user._id)

    if(!user){
        throw new ApiError(404,"user not found")
    }

    const videoFileLocalPath = req.files?.videoFile[0]?.path
    const thumbnailLocalPath = req.files?.thumbnail[0]?.path

    if(!(videoFileLocalPath && thumbnailLocalPath)){
        throw new ApiError(400,"videoFile and thumbnail is required")
    }

    const videoFile = await uploadOnCloudinary(videoFileLocalPath)
    const thumbnail = await uploadOnCloudinary(thumbnailLocalPath)


    if (!videoFile?.secure_url || !thumbnail?.secure_url) {
    throw new ApiError(500, "Upload failed, missing URLs");
  }

    const uploadedVideo = await Video.create(
    {
       videoFile:videoFile.secure_url,
       thumbnail:thumbnail.secure_url,
       owner:user._id,
       title,
       description,
       duration:Math.floor(videoFile.duration || 0),     
    }
);    
    return res.status(201).json(
        new ApiResponse(201,uploadedVideo,"vidoe uploaded Successfully")
    )
    

})

const getVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const userId = req.user?._id;


  const video = await Video.findById(videoId)
    .populate("owner", "fullName userName avatar");

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  video.views = (video.views || 0) + 1;
  await video.save();

  if (userId) {
    await User.findByIdAndUpdate(userId, {
      $addToSet: { watchHistory: video._id } 
    });
  }

  const likesCount = await Like.countDocuments({
    video: video._id
  });

  let isLiked = false;
  if (userId) {
    const liked = await Like.findOne({
      video: video._id,
      likedBy: userId
    });
    isLiked = !!liked;
  }

  res.status(200).json(
    new ApiResponse(
      200,
      {
        ...video.toObject(),
        likesCount,
        isLiked
      },
      "Video fetched successfully"
    )
  );
});



const updateVideo = asyncHandler(async (req, res) => {
    
    //TODO: update video details like title, description, thumbnail
    // destructure details and videoid
    // validate fields and get video from db
    // video.save with validation false and return
    const { videoId } = req.params
    const {title,description} = req.body;
    if(!(title||description)){
        throw new ApiError(400,"title or description is required");
    }
    // can be optional call depend on efficency
    const video = await Video.findById(videoId);
    if(!video){
        throw new ApiError(400,"video is not found");
    }

   if (!video.owner.equals(req.user._id)) {
  throw new ApiError(401, "Unauthorized Access");
   }

    const thumbnailLocalPath = req.file?.path;
    if(!thumbnailLocalPath){
        throw new ApiError(400,"thumbnail file is missing")
    }

    const thumbnail = await uploadOnCloudinary(thumbnailLocalPath);
    if(!thumbnail.secure_url){
        throw new ApiError(400,"thumbnail url is missing")
    }

   const updatedVideo = await Video.findByIdAndUpdate(
        video._id,
        {
            $set:{
                description,
                title,
                thumbnail:thumbnail?.secure_url,
            }
        },
        {new: true}
    )

    res
    .status(200)
    .json(
        new ApiResponse(200,updatedVideo,"video Details updated Successfully")
    )
    
    // things can do more in this like delete previous thumbnails picture from cloudinary
})

const deleteVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  const video = await Video.findById(videoId);
  if (!video) throw new ApiError(404, "Video not found");

  if (!video.owner.equals(req.user._id)) {
    throw new ApiError(401, "Unauthorized Access");
  }

  // Delete related resources in parallel ex comment likes
  await Promise.all([
    Video.findByIdAndDelete(videoId),
    Comment.deleteMany({ video: videoId }),
    Like.deleteMany({ video: videoId }),
    Playlist.updateMany({ videos: videoId }, { $pull: { videos: videoId } }),
    // future task (need to modify schema and controllers also )
    // cloudinary.uploader.destroy(video.videoFilePublicId, { resource_type: "video" }),
    // cloudinary.uploader.destroy(video.thumbnailPublicId, { resource_type: "image" })
  ]);

  res.status(200).json(
    new ApiResponse(200, null, "Video and related data deleted successfully")
  );
});


const togglePublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    
    const video = await Video.findById(videoId);
    if(!video){
        throw new ApiError(400,"video is not found");
    }

   if (!video.owner.equals(req.user._id)) {
  throw new ApiError(401, "Unauthorized Access");
   }
   
    const updatedVideo = await Video.findByIdAndUpdate(
        video._id,
        {
            $set:{
                isPublished:!video.isPublished,
            }
        },
        {new: true}
    )

    res
    .status(200)
    .json(
        new ApiResponse(200,null,"video Details updated Successfully")
    )

})

export {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
}