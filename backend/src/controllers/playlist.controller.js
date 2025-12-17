import mongoose, {isValidObjectId} from "mongoose"
import {Playlist} from "../models/playlist.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"
import { Video } from "../models/video.model.js"
import { User } from "../models/user.model.js"

const createPlaylist = asyncHandler(async (req, res) => {
    const {name, description} = req.body
   if(!(name && description)){
    throw new ApiError(401,"name and description is required")
   }

   const playlist = await Playlist.create({
    name,
    description,
    owner: req.user._id
   })

   if(!playlist){
    throw new ApiError(500,"playlist not created! please try again")
   }

   res
   .status(201)
   .json(
    new ApiResponse(201,playlist,"playlist created successfully")
   )
    
})

const getUserPlaylists = asyncHandler(async (req, res) => {
  const { userId } = req.params;

 
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

 
  const playlists = await Playlist.find({ owner: userId })
    .populate("videos", "title thumbnail duration") 
    .sort({ createdAt: -1 });

  res.status(200).json(
    new ApiResponse(200, playlists, "Fetched user playlists successfully")
  );
});


const getPlaylistById = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;

  
  const playlist = await Playlist.findById(playlistId)
    .populate("owner", "username avatar") 
    .populate("videos", "title thumbnail duration"); 

  if (!playlist) throw new ApiError(404, "Playlist not found");

  res.status(200).json(
    new ApiResponse(200, playlist, "Fetched playlist successfully")
  );
});


const addVideoToPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;

  const playlist = await Playlist.findById(playlistId);
  if (!playlist) throw new ApiError(404, "Playlist not found");

  // Authorization
  if (!playlist.owner.equals(req.user._id)) {
    throw new ApiError(401, "Unauthorized Access");
  }

  // Check if video exists
  const video = await Video.findById(videoId);
  if (!video) throw new ApiError(404, "Video not found");

  // Prevent duplicates
  if (playlist.videos.includes(videoId)) {
    throw new ApiError(400, "Video already in playlist");
  }

  playlist.videos.push(videoId);
  await playlist.save();

  res.status(200).json(
    new ApiResponse(200, playlist, "Video added to playlist successfully")
  );
});



const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;

  const playlist = await Playlist.findById(playlistId);
  if (!playlist) throw new ApiError(404, "Playlist not found");

  if (!playlist.owner.equals(req.user._id)) {
    throw new ApiError(401, "Unauthorized Access");
  }

  playlist.videos = playlist.videos.filter(
    (vid) => vid.toString() !== videoId
  );
  await playlist.save();

  res.status(200).json(
    new ApiResponse(200, playlist, "Video removed from playlist successfully")
  );
});


const deletePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;

  const playlist = await Playlist.findById(playlistId);
  if (!playlist) throw new ApiError(404, "Playlist not found");

  if (!playlist.owner.equals(req.user._id)) {
    throw new ApiError(401, "Unauthorized Access");
  }

  await Playlist.findByIdAndDelete(playlistId);

  res.status(200).json(
    new ApiResponse(200, null, "Playlist deleted successfully")
  );
});


const updatePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;
  const { name, description } = req.body;

  const playlist = await Playlist.findById(playlistId);
  if (!playlist) throw new ApiError(404, "Playlist not found");

  if (!playlist.owner.equals(req.user._id)) {
    throw new ApiError(401, "Unauthorized Access");
  }

  // Validate inputs
  if (!name?.trim() && !description?.trim()) {
    throw new ApiError(400, "Name or description is required");
  }

  if (name?.trim()) playlist.name = name;
  if (description?.trim()) playlist.description = description;

  await playlist.save();

  res.status(200).json(
    new ApiResponse(200, playlist, "Playlist updated successfully")
  );
});


export {
    createPlaylist,
    getUserPlaylists,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist
}