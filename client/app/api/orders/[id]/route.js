import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/db.js";
import { getUserFromRequest } from "../../../../lib/backend/auth.js";
import Order from "../../../../lib/backend/models/orderModel.js";

export async function GET(request, { params }) {
  try {
    await connectDB();
    const user = await getUserFromRequest(request);
    if (!user) return NextResponse.json({ message: "Not authorized" }, { status: 401 });
    const { id } = await params;
    const order = await Order.findOne({ _id: id, userId: user._id }).select("-__v");
    if (!order) return NextResponse.json({ success: false, message: "Order not found" }, { status: 404 });
    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error("Get order by ID error:", error);
    return NextResponse.json({ success: false, message: "Server error while fetching order" }, { status: 500 });
  }
}
