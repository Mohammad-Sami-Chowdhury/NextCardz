import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "./cloudinary.js";

const designStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "designs",
    allowed_formats: ["jpg", "jpeg", "png", "pdf", "svg", "ai", "eps", "psd"],
    resource_type: "auto",
  }
});

const designParser = multer({ 
  storage: designStorage,
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

export default designParser;