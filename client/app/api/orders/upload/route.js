import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/db.js";
import { getUserFromRequest } from "../../../../lib/backend/auth.js";
import { uploadFormFile } from "../../../../lib/backend/uploads.js";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    await connectDB();
    const user = await getUserFromRequest(request);
    if (!user) return NextResponse.json({ message: "Not authorized" }, { status: 401 });
    const form = await request.formData();
    const file = form.get("design");
    if (!file || typeof file.arrayBuffer !== "function" || file.size === 0) {
      return NextResponse.json({ success: false, message: "No file uploaded" }, { status: 400 });
    }
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ success: false, message: "File size must be less than 10MB" }, { status: 413 });
    }
    const allowed = ["jpg", "jpeg", "png", "pdf", "svg", "ai", "eps", "psd"];
    const extension = String(file.name || "").split(".").pop().toLowerCase();
    if (!allowed.includes(extension)) return NextResponse.json({ success: false, message: "Unsupported file type" }, { status: 400 });
    const uploaded = await uploadFormFile(file, { folder: "designs", resourceType: "auto", allowedFormats: allowed });
    return NextResponse.json({
      success: true, message: "Design uploaded successfully",
      design: { public_id: uploaded.public_id, url: uploaded.secure_url, originalName: file.name, size: file.size, mimetype: file.type },
    });
  } catch (error) {
    console.error("Design upload error:", error);
    return NextResponse.json({ success: false, message: "File upload failed" }, { status: 500 });
  }
}
