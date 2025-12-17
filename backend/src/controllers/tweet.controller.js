import mongoose, { isValidObjectId } from "mongoose"
import {Tweet} from "../models/tweet.model.js"
import {User} from "../models/user.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"
import { Like } from "../models/like.model.js"

const createTweet = asyncHandler(async (req, res) => {
    //TODO: create tweet
    const {content} = req.body
    if(!content){
        throw new ApiError(400,"content is required")
    }

    const tweet = await Tweet.create({
        content,
        owner:req.user._id,
    })

    if(!tweet){
        throw new ApiError(500,"something went wrong please try agaain")
    }

    res
    .status(200)
    .json(
        new ApiResponse(200,tweet,"tweet created successfully")
    )
})

const getUserTweets = asyncHandler(async (req, res) => {
    // TODO: get user tweets
    const {userId} = req.params;
    const tweet = await Tweet.find({owner:userId})
    if(!tweet){
        throw new ApiError(404,"tweet not found")
    }

    res
    .status(201)
    .json(
        new ApiResponse(201,tweet,"tweet feched successfully")
    )
})

const updateTweet = asyncHandler(async (req, res) => {
    //TODO: update tweet
    const {tweetId} = req.params
    const {content} = req.body
    if(!content){
        throw new ApiError(400,"content is required")
    }
    const tweet = await Tweet.findById(tweetId)
    if(!tweet){
        throw new ApiError(400,"tweet not found")
    }
    
    if(!tweet.owner.equals(req.user._id)){
        throw new ApiError(404,"UnAuthorized Access")
    }

    const updatedTweet = await Tweet.findByIdAndUpdate(
           tweet._id,
            {
                $set:{
                    content,
                }
            },
            {new: true}
        )

        if(!updatedTweet){
            throw new ApiError(500,"Tweet not updated please try again")
        }
     
        res
        .status(201)
        .json(
            new ApiResponse(201,updatedTweet,"Tweet updated successfully")
        )

})

const deleteTweet = asyncHandler(async (req, res) => {
    //TODO: delete tweet
    const {tweetId} = req.params
    const tweet  = await Tweet.findById(tweetId)
    if(!tweet){
        throw new ApiError(404,"tweet not found") 
       }

    if(!tweet.owner.equals(req.user._id)){
        throw new ApiError(401,"Unauthorized Access")
    }   
    
     await Promise.all([
       Tweet.findByIdAndDelete(tweet._id),
       Like.deleteMany({ tweet: tweet._id }),
     ]);
   
     res.status(200).json(
       new ApiResponse(200, null, "tweet and related data deleted successfully")
     )

})

export {
    createTweet,
    getUserTweets,
    updateTweet,
    deleteTweet
}