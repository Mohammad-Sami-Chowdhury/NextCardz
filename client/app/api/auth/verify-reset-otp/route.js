import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/db.js";
import User from "../../../../lib/backend/models/userModel.js";

export async function POST(request) {
  try {
    await connectDB();
    const { email, otp } = await request.json();
    if (!email || !otp) return NextResponse.json({ message: "Email and OTP are required" }, { status: 400 });
    const user = await User.findOne({ email: String(email).toLowerCase() });
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });
    if (user.resetOtp !== String(otp)) return NextResponse.json({ message: "Invalid OTP" }, { status: 400 });
    if (!user.resetOtpExpiry || Date.now() > new Date(user.resetOtpExpiry).getTime()) return NextResponse.json({ message: "OTP expired" }, { status: 400 });
    user.resetOtp = null; user.resetOtpExpiry = null; await user.save();
    return NextResponse.json({ message: "OTP verified successfully", email: user.email });
  } catch (error) {
    console.error("Reset OTP verification error:", error);
    return NextResponse.json({ message: "Server error while verifying reset OTP" }, { status: 500 });
  }
}
