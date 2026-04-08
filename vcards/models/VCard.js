const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const vcardSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    company: { type: String, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    location: { type: String, trim: true },
    website: { type: String, trim: true },
    pin: { type: String, required: true, select: false },
    theme: { type: String, default: "dark", enum: ["dark", "light"] },
    colorScheme: {
      type: String,
      default: "professional",
      enum: ["professional", "navy", "emerald", "sapphire", "bronze"],
    },
    profileImage: { url: String, publicId: String },
    coverImage: { url: String, publicId: String },
    cvFile: { url: String, publicId: String },
    skills: [{ name: String, level: Number }],
    services: [
      { icon: String, title: String, description: String, features: [String] },
    ],
    socialLinks: [{ icon: String, platform: String, url: String }],
    isActive: { type: Boolean, default: true },
    pinAttempts: { type: Number, default: 0 },
    lastPinAttempt: Date,
  },
  { timestamps: true }
);

vcardSchema.pre("save", async function (next) {
  if (!this.isModified("pin")) return next();
  this.pin = await bcrypt.hash(this.pin, 10);
  next();
});

vcardSchema.methods.comparePin = async function (candidatePin) {
  return await bcrypt.compare(candidatePin, this.pin);
};

module.exports = mongoose.model("VCard", vcardSchema);