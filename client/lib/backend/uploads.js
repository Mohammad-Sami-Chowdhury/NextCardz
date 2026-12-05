import cloudinary from "./config/cloudinary.js";

export function uploadBuffer(buffer, options = {}) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder || "nextcardz",
        resource_type: options.resourceType || "image",
        ...(options.allowedFormats ? { allowed_formats: options.allowedFormats } : {}),
        ...(options.transformation ? { transformation: options.transformation } : {}),
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
}

export async function uploadFormFile(file, options = {}) {
  if (!file || typeof file.arrayBuffer !== "function") return null;
  const buffer = Buffer.from(await file.arrayBuffer());
  return uploadBuffer(buffer, options);
}
