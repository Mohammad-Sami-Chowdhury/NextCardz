import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const addressSchema = new mongoose.Schema({
  type: { type: String, default: "Home" },
  road: { type: String },
  city: { type: String },
  state: { type: String },
  division: { type: String },
  postalCode: { type: String },
  country: { type: String },
  isPrimary: { type: Boolean, default: false },
});

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    profilePicture: {
      type: String,
      default: "",
    },
    bio: { type: String, default: "" },
    company: { type: String, default: "" },
    position: { type: String, default: "" },
    website: { type: String, default: "" },
    joinDate: { type: String, default: "" },
    addresses: { type: [addressSchema], default: [] },
    otp: { type: String },
    otpExpiry: { type: Date },
    resetOtp: { type: String },
    resetOtpExpiry: { type: Date },
    isVerified: { type: Boolean, default: false },
    role: { type: String, enum: ["user", "admin"], default: "user" },
  },
  {
    timestamps: true,
    // Better Auth uses the singular "user" collection by default.
    // Keep legacy Mongoose queries on that same collection instead of creating "users".
    collection: "user",
  }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const saltRounds = 10;
    this.password = await bcrypt.hash(this.password, saltRounds);
    next();
  } catch (error) {
    next(error);
  }
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error("Password comparison failed");
  }
};

const User =
  mongoose.models.User ||
  mongoose.model("User", userSchema);

export default User;
