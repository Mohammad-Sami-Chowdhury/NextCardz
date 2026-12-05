import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { connectDB } from "../../../../lib/db.js";
import User from "../../../../lib/backend/models/userModel.js";

export async function POST(request) {
  try {
    await connectDB();
    const { email, password } = await request.json();
    if (!email || !password) return NextResponse.json({ message: "Email and password are required" }, { status: 400 });
    const user = await User.findOne({ email: String(email).toLowerCase() });
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });
    if (!user.isVerified) return NextResponse.json({ message: "Please verify your account first" }, { status: 401 });
    if (!(await user.comparePassword(password))) return NextResponse.json({ message: "Invalid credentials" }, { status: 400 });
    const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "7d" });
    return NextResponse.json({
      token,
      user: {
        id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email,
        phone: user.phone, profilePicture: user.profilePicture, addresses: user.addresses,
        company: user.company, position: user.position, website: user.website, bio: user.bio, joinDate: user.joinDate,
      },
    });
  } catch (error) {
    console.error("Signin error:", error);
    return NextResponse.json({ message: "Server error during signin" }, { status: 500 });
  }
}
