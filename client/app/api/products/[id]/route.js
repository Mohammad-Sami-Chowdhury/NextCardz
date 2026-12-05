import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/db.js";
import Product from "../../../../lib/backend/models/productModel.js";

export async function GET(_request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const product = await Product.findById(id);
    if (!product) return NextResponse.json({ message: "Product not found" }, { status: 404 });
    return NextResponse.json(product);
  } catch (error) {
    console.error("Get product error:", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
