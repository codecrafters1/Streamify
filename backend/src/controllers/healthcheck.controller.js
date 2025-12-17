import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"


const healthcheck = asyncHandler(async (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Service is healthy",
    timestamp: new Date().toISOString()
  });
});


export {
    healthcheck
    }