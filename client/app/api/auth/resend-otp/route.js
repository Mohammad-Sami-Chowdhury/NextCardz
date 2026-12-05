import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/db.js";
import User from "../../../../lib/backend/models/userModel.js";
import { sendVerificationEmail } from "../../../../lib/backend/utils/emailService.js";

export async function POST(request) {
  try {
    await connectDB();
    const { email } = await request.json();
    if (!email) return NextResponse.json({ message: "Email is required" }, { status: 400 });
    const user = await User.findOne({ email: String(email).toLowerCase() });
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });
    if (user.isVerified) return NextResponse.json({ message: "User already verified" }, { status: 400 });
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    user.otp = otp; user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
    await user.save();
    await sendVerificationEmail(user.email, otp);
    return NextResponse.json({ message: "OTP resent successfully" });
  } catch (error) {
    console.error("Resend OTP error:", error);
    return NextResponse.json({ message: "Server error while resending OTP" }, { status: 500 });
  }
}
