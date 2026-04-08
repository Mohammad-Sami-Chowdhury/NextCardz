const cloudinary = require("../config/cloudinary");

const uploadToCloudinary = (buffer, folder = "vcards", type = "profile") => {
  return new Promise((resolve, reject) => {
    let transformation = [];
    let resourceType = "auto"; 

    // Image Settings
    if (type === "profile") {
      transformation = [{ width: 500, height: 500, crop: "fill", gravity: "face" }, { quality: "auto" }];
    } else if (type === "cover") {
      transformation = [{ width: 1200, crop: "limit" }, { quality: "auto" }];
    } 
    // 🔥 PDF Settings
    else if (type === "cv") {
      // PDF does not need resizing transformation
      resourceType = "auto";
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: folder,
        resource_type: resourceType,
        transformation: transformation,
        // For CV, we prefer 'pdf' or allow auto detection
        format: type === "cv" ? "pdf" : undefined 
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    uploadStream.end(buffer);
  });
};

module.exports = { uploadToCloudinary };