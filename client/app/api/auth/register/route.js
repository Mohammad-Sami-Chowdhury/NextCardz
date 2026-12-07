import { NextResponse } from "next/server";
import { getAuth } from "../../../../lib/auth.js";
import { uploadFormFile } from "../../../../lib/backend/uploads.js";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const form = await request.formData();
    const firstName = String(form.get("firstName") || "").trim();
    const lastName = String(form.get("lastName") || "").trim();
    const email = String(form.get("email") || "").trim().toLowerCase();
    const password = String(form.get("password") || "");
    const phone = String(form.get("phone") || "").trim();

    if (!firstName || !lastName || !email || password.length < 8) {
      return NextResponse.json(
        { message: "Please provide your name, email, and a password of at least 8 characters." },
        { status: 400 }
      );
    }

    let addresses = [];
    const addressesValue = form.get("addresses");
    if (addressesValue) {
      try {
        addresses = JSON.parse(String(addressesValue));
        if (!Array.isArray(addresses)) throw new Error("Addresses must be an array.");
      } catch {
        return NextResponse.json({ message: "Invalid addresses format." }, { status: 400 });
      }
    }

    let profilePicture = "";
    const picture = form.get("profilePicture");
    if (picture && typeof picture.arrayBuffer === "function" && picture.size > 0) {
      if (picture.size > 5 * 1024 * 1024) {
        return NextResponse.json({ message: "Profile image must be smaller than 5MB." }, { status: 413 });
      }
      const uploaded = await uploadFormFile(picture, {
        folder: "profilePicture",
        allowedFormats: ["jpg", "jpeg", "png"],
        transformation: [{ width: 500, height: 500, crop: "limit" }],
      });
      profilePicture = uploaded.secure_url;
    }

    const auth = await getAuth();
    const result = await auth.api.signUpEmail({
      body: {
        name: `${firstName} ${lastName}`.trim(),
        email,
        password,
        firstName,
        lastName,
        phone,
        profilePicture,
        addresses,
      },
      headers: request.headers,
    });

    return NextResponse.json({
      success: true,
      message: "Account created. A verification code has been sent to your email.",
      email,
      userId: result?.user?.id || null,
    }, { status: 201 });
  } catch (error) {
    console.error("Better Auth signup error:", error);
    const status = Number(error?.status) || 400;
    return NextResponse.json(
      { success: false, message: error?.message || "Unable to create your account." },
      { status: status >= 400 && status < 600 ? status : 400 }
    );
  }
}
