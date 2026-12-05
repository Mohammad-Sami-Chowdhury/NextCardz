import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/db.js";
import User from "../../../../lib/backend/models/userModel.js";
import { sendVerificationEmail } from "../../../../lib/backend/utils/emailService.js";
import { uploadFormFile } from "../../../../lib/backend/uploads.js";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    await connectDB();
    const form = await request.formData();
    const firstName = String(form.get("firstName") || "").trim();
    const lastName = String(form.get("lastName") || "").trim();
    const email = String(form.get("email") || "").trim().toLowerCase();
    const password = String(form.get("password") || "");
    const phone = String(form.get("phone") || "");
    const addressesValue = form.get("addresses");
    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (await User.findOne({ email })) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }
    let addresses = [];
    if (addressesValue) {
      try { addresses = JSON.parse(String(addressesValue)); }
      catch { return NextResponse.json({ error: "Invalid addresses format" }, { status: 400 }); }
    }
    const picture = form.get("profilePicture");
    let profilePicture = "";
    if (picture && typeof picture.arrayBuffer === "function" && picture.size > 0) {
      const uploaded = await uploadFormFile(picture, {
        folder: "profilePicture",
        allowedFormats: ["jpg", "jpeg", "png"],
        transformation: [{ width: 500, height: 500, crop: "limit" }],
      });
      profilePicture = uploaded.secure_url;
    }
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const user = await User.create({
      firstName, lastName, email, password, phone, addresses, profilePicture,
      otp, otpExpiry: new Date(Date.now() + 5 * 60 * 1000),
      resetOtp: "", resetOtpExpiry: null, isVerified: false,
    });
    await sendVerificationEmail(email, otp);
    return NextResponse.json({ message: "User created! OTP sent to email.", userId: user._id }, { status: 201 });
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json({ error: "Server error during signup" }, { status: 500 });
  }
}
