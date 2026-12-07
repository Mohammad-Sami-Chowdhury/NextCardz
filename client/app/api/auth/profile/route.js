import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/db.js";
import { getUserFromRequest } from "../../../../lib/backend/auth.js";
import { uploadFormFile } from "../../../../lib/backend/uploads.js";
import { getAuth } from "../../../../lib/auth.js";

export const runtime = "nodejs";

function publicUser(user) {
  return {
    id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email, role: user.role || "user",
    phone: user.phone, profilePicture: user.profilePicture, addresses: user.addresses,
    company: user.company, position: user.position, website: user.website, bio: user.bio,
    joinDate: user.joinDate, isVerified: user.isVerified,
  };
}

export async function GET(request) {
  try {
    await connectDB();
    const user = await getUserFromRequest(request);
    if (!user) return NextResponse.json({ message: "Not authorized" }, { status: 401 });
    return NextResponse.json({ success: true, user: publicUser(user) });
  } catch (error) {
    console.error("Get profile error:", error);
    return NextResponse.json({ message: "Server error while fetching profile" }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    await connectDB();
    const user = await getUserFromRequest(request);
    if (!user) return NextResponse.json({ message: "Not authorized" }, { status: 401 });
    const form = await request.formData();
    for (const field of ["firstName", "lastName", "phone", "company", "position", "website", "bio"]) {
      const value = form.get(field);
      if (value !== null) user[field] = String(value);
    }
    const addresses = form.get("addresses");
    if (addresses) {
      try { user.addresses = JSON.parse(String(addresses)); }
      catch { return NextResponse.json({ error: "Invalid addresses format" }, { status: 400 }); }
    }
    const image = form.get("profileImage");
    if (image && typeof image.arrayBuffer === "function" && image.size > 0) {
      const uploaded = await uploadFormFile(image, {
        folder: "profilePicture",
        allowedFormats: ["jpg", "jpeg", "png"],
        transformation: [{ width: 500, height: 500, crop: "limit" }],
      });
      user.profilePicture = uploaded.secure_url;
    }
    const auth = await getAuth();
    await auth.api.updateUser({
      body: {
        name: `${user.firstName} ${user.lastName}`.trim(),
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        profilePicture: user.profilePicture,
        addresses: user.addresses,
        company: user.company,
        position: user.position,
        website: user.website,
        bio: user.bio,
      },
      headers: request.headers,
    });
    await user.save();
    return NextResponse.json({ success: true, message: "Profile updated successfully", user: publicUser(user) });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json({ message: "Server error while updating profile" }, { status: 500 });
  }
}
