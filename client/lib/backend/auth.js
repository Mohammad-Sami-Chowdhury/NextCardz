import jwt from "jsonwebtoken";
import User from "./models/userModel.js";
import { getAuth } from "../auth.js";

export async function getUserFromRequest(request) {
  // Prefer Better Auth's signed, httpOnly cookie session.
  try {
    const auth = await getAuth();
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (session?.user?.id) {
      const user = await User.findById(session.user.id).select("-password");
      if (user) return user;
    }
  } catch (error) {
    // Keep legacy JWT sessions working during the staged migration.
    console.error("Better Auth session lookup failed:", error?.message || error);
  }

  // Temporary compatibility for clients that have not yet moved to cookies.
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
