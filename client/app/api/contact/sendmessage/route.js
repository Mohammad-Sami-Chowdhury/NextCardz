import { NextResponse } from "next/server";
import { contactFormSubmission } from "../../../../lib/backend/utils/emailService.js";

export async function POST(request) {
  try {
    const { name, email, subject, message } = await request.json();
    if (!name || !email || !subject || !message) {
      return NextResponse.json({ success: false, message: "All fields are required" }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, message: "Please provide a valid email address" }, { status: 400 });
    }
    await contactFormSubmission({ name, email, subject, message });
    return NextResponse.json({ success: true, message: "Your message has been sent successfully! We will get back to you soon." });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json({ success: false, message: "Something went wrong. Please try again later." }, { status: 500 });
  }
}
