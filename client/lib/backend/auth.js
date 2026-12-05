import jwt from "jsonwebtoken";
import User from "./models/userModel.js";

export async function getUserFromRequest(request) {
  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return await User.findById(decoded.id).select("-password");
  } catch {
    return null;
  }
}

export function unauthorized() {
  return Response.json({ message: "Not authorized" }, { status: 401 });
}
