import User from "./models/userModel.js";
import { getAuth } from "../auth.js";

export async function getUserFromRequest(request) {
  try {
    const auth = await getAuth();
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) return null;
    return await User.findById(session.user.id).select("-password");
  } catch (error) {
    console.error("Better Auth session lookup failed:", error?.message || error);
    return null;
  }
}

export function unauthorized() {
  return Response.json({ message: "Not authorized" }, { status: 401 });
}


export async function getAdminFromRequest(request) {
  try {
    const auth = await getAuth();
    const session = await auth.api.getSession({ headers: request.headers });
    if (session?.user?.role !== "admin") return null;
    return session.user;
  } catch (error) {
    console.error("Admin session lookup failed:", error?.message || error);
    return null;
  }
}

export function forbidden() {
  return Response.json({ message: "Forbidden" }, { status: 403 });
}
