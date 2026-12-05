import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/db.js";
import User from "../../../../lib/backend/models/userModel.js";

export async function POST(request) {
  try {
    await connectDB();
    const { email, otp } = await request.json();
    const user = await User.findOne({ email: String(email || "").toLowerCase() });
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });
    if (user.isVerified) return NextResponse.json({ message: "User already verified" }, { status: 400 });
    if (user.otp !== String(otp || "")) return NextResponse.json({ message: "Invalid OTP" }, { status: 400 });
    if (!user.otpExpiry || Date.now() > new Date(user.otpExpiry).getTime()) return NextResponse.json({ message: "OTP expired" }, { status: 400 });
    user.isVerified = true; user.otp = null; user.otpExpiry = null;
    await user.save();
    return NextResponse.json({ message: "OTP verified successfully", user: { id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email } });
  } catch (error) {
    console.error("OTP verification error:", error);
    return NextResponse.json({ message: "Server error during OTP verification" }, { status: 500 });
  }
}
