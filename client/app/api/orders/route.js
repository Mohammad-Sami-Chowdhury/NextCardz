import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db.js";
import { getUserFromRequest } from "../../../lib/backend/auth.js";
import Order from "../../../lib/backend/models/orderModel.js";
import { sendOrderConfirmationEmail, sendAdminOrderNotification } from "../../../lib/backend/utils/emailService.js";

export async function GET(request) {
  try {
    await connectDB();
    const user = await getUserFromRequest(request);
    if (!user) return NextResponse.json({ message: "Not authorized" }, { status: 401 });
    const orders = await Order.find({ userId: user._id }).sort({ createdAt: -1 }).select("-__v");
    return NextResponse.json({ success: true, count: orders.length, orders });
  } catch (error) {
    console.error("Get orders error:", error);
    return NextResponse.json({ success: false, message: "Server error while fetching orders" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const user = await getUserFromRequest(request);
    if (!user) return NextResponse.json({ message: "Not authorized" }, { status: 401 });
    const { items, totalAmount, shippingAddress, paymentMethod, design } = await request.json();
    if (!Array.isArray(items) || !items.length || !totalAmount || !shippingAddress || !paymentMethod) {
      return NextResponse.json({ success: false, message: "Missing required order fields" }, { status: 400 });
    }
    const order = await Order.create({
      orderNumber: "ORD-" + Date.now(), userId: user._id, items, totalAmount,
      shippingAddress, paymentMethod, status: "pending", design: design || null,
    });
    let userEmailSent = false;
    let adminEmailSent = false;
    try {
      await sendOrderConfirmationEmail(user.email, {
        orderNumber: order.orderNumber,
        customerName: user.firstName + " " + user.lastName,
        totalAmount, paymentMethod, items, shippingAddress, design: order.design,
      });
      userEmailSent = true;
    } catch (error) { console.error("Order confirmation email failed:", error); }
    try {
      await sendAdminOrderNotification({
        orderNumber: order.orderNumber,
        customerName: user.firstName + " " + user.lastName,
        customerEmail: user.email, customerPhone: user.phone,
        totalAmount, paymentMethod, items, shippingAddress, design: order.design,
      });
      adminEmailSent = true;
    } catch (error) { console.error("Admin order email failed:", error); }
    return NextResponse.json({
      success: true, message: "Order created successfully",
      order: { id: order._id, orderNumber: order.orderNumber, items: order.items, totalAmount: order.totalAmount, status: order.status, createdAt: order.createdAt, design: order.design },
      userEmailSent, adminEmailSent,
    }, { status: 201 });
  } catch (error) {
    console.error("Order creation error:", error);
    return NextResponse.json({ success: false, message: "Server error while creating order" }, { status: 500 });
  }
}
