import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/db.js";
import User from "../../../../lib/backend/models/userModel.js";

export async function POST(request) {
  try {
    await connectDB();
    const { email, newPassword } = await request.json();
    if (!email || !newPassword) return NextResponse.json({ message: "Email and new password are required" }, { status: 400 });
    if (String(newPassword).length < 8) return NextResponse.json({ message: "Password must be at least 8 characters" }, { status: 400 });
    const user = await User.findOne({ email: String(email).toLowerCase() });
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });
    user.password = newPassword; await user.save();
    return NextResponse.json({ message: "Password reset successfully", email: user.email });
  } catch (error) {
    console.error("Password reset error:", error);
    return NextResponse.json({ message: "Server error while resetting password" }, { status: 500 });
  }
}
