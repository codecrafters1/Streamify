import {v2 as cloudinary} from 'cloudinary'
import fs from 'fs'

cloudinary.config({
 cloud_name:process.env.CLOUDINARY_CLOUD_NAME,
 api_key:process.env.CLOUDINARY_API_KEY,
 api_secret:process.env.CLOUDINARY_API_SECRET,
});


const uploadOnCloudinary = async (localFilePath) => {
  if (!localFilePath) {
    console.log("No file path received");
    return null;
  }

  console.log("Uploading file:", localFilePath);

  try {
    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: "auto",
    });

    console.log("Cloudinary uploaded:", response.secure_url);

    fs.unlinkSync(localFilePath); // delete file
    return response;

  } catch (error) {
    console.log(" Cloudinary upload failed:", error.message);

    try { fs.unlinkSync(localFilePath); } catch {}
    return null;
  }
};


export  {uploadOnCloudinary}

















// const uploadOnCloudinary = async (localFilePath) =>{
  
//    try{
// if(!localFilePath) return null
// //upload to cloudinary
// const response = await cloudinary.uploader.upload(localFilePath,{
//     resource_type:"auto"
// })
// // file has been uploaded successfull
// console.log("file is uploaded on cloudinary",response.url);
// fs.unlinkSync(localFilePath);
// return response;

//    } catch(error){
//   fs.unlinkSync(localFilePath) // remove the locally saved iemporary file as the upload operation got failed
//   return null;
//    }

// }

// const uploadOnCloudinary = async (localFilePath) => {
//   if (!localFilePath) return null;

//   try {
//     const response = await cloudinary.uploader.upload(localFilePath, {
//       resource_type: "auto",
//     });

//     console.log("file is uploaded on cloudinary", response.url);

//     // delete local file after success
//     try {
//       fs.unlinkSync(localFilePath);
//     } catch (err) {
//       console.error("Failed to delete local file (success):", err.message);
//     }

//     return response;
//   } catch (error) {
//     console.error("Cloudinary upload error:", error.message);

//     // best-effort delete on failure
//     try {
//       fs.unlinkSync(localFilePath);
//     } catch (err) {
//       console.error("Failed to delete local2 file (error):", err.message);
//     }

//     return null;
//   }
// };


