import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/db.js";
import User from "../../../../lib/backend/models/userModel.js";
import { sendPasswordResetEmail } from "../../../../lib/backend/utils/emailService.js";

export async function POST(request) {
  try {
    await connectDB();
    const { email } = await request.json();
    if (!email) return NextResponse.json({ message: "Email is required" }, { status: 400 });
    const user = await User.findOne({ email: String(email).toLowerCase() });
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    user.resetOtp = otp; user.resetOtpExpiry = new Date(Date.now() + 5 * 60 * 1000);
    await user.save();
    await sendPasswordResetEmail(user.email, otp);
    return NextResponse.json({ message: "OTP sent to your email" });
  } catch (error) {
    console.error("Password reset request error:", error);
    return NextResponse.json({ message: "Server error while requesting password reset" }, { status: 500 });
  }
}
