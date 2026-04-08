// controllers/authController.js
import User from "../models/userModel.js";
import jwt from "jsonwebtoken";
import { 
  sendVerificationEmail, 
  sendPasswordResetEmail 
} from "../utils/emailService.js";

export const signup = async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone, addresses } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const profileImageUrl = req.file ? req.file.path : "";

    let parsedAddresses = [];
    if (addresses) {
      try {
        parsedAddresses = JSON.parse(addresses);
      } catch (parseError) {
        return res.status(400).json({ error: "Invalid addresses format" });
      }
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = Date.now() + 5 * 60 * 1000;

    const newUser = await User.create({
      firstName,
      lastName,
      email,
      password,
      phone,
      profilePicture: profileImageUrl,
      addresses: parsedAddresses,
      otp,
      otpExpiry,
      resetOtp: "",
      resetOtpExpiry: "",
      isVerified: false,
    });

    // Send verification email
    await sendVerificationEmail(email, otp);

    res.status(201).json({
      message: "User created! OTP sent to email.",
      userId: newUser._id,
    });
  } catch (error) {
    console.error("Signup error:", error);
    if (req.file && req.file.public_id) {
      await cloudinary.uploader
        .destroy(req.file.public_id)
        .catch((err) =>
          console.error("Failed to cleanup uploaded image:", err)
        );
    }
    res.status(500).json({ error: "Server error during signup" });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    if (user.isVerified) {
      return res.status(400).json({ message: "User already verified" });
    }
    
    if (user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }
    
    if (Date.now() > user.otpExpiry) {
      return res.status(400).json({ message: "OTP expired" });
    }
    
    user.isVerified = true;
    user.otp = null;
    user.otpExpiry = null;
    await user.save();
    
    res.status(200).json({ 
      message: "OTP verified successfully",
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email
      }
    });
  } catch (error) {
    console.error("OTP verification error:", error);
    res.status(500).json({ message: "Server error during OTP verification" });
  }
};

export const signin = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    if (!user.isVerified) {
      return res.status(401).json({ message: "Please verify your account first" });
    }
    
    const isPasswordCorrect = await user.comparePassword(password);
    if (!isPasswordCorrect) {
      return res.status(400).json({ message: "Invalid credentials" });
    }
    
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    res.status(200).json({
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        profilePicture: user.profilePicture,
        addresses: user.addresses,
        company: user.company,
        position: user.position,
        website: user.website,
        bio: user.bio,
        joinDate: user.joinDate,
      },
    });
  } catch (err) {
    console.error("Signin error:", err);
    res.status(500).json({ message: "Server error during signin" });
  }
};

export const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    if (user.isVerified) {
      return res.status(400).json({ message: "User already verified" });
    }
    
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = Date.now() + 5 * 60 * 1000;
    
    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();
    
    // Resend OTP email
    await sendVerificationEmail(email, otp);

    res.status(200).json({ message: "OTP resent successfully" });
  } catch (error) {
    console.error("Resend OTP error:", error);
    res.status(500).json({ message: "Server error while resending OTP" });
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        profilePicture: user.profilePicture,
        addresses: user.addresses,
        company: user.company,
        position: user.position,
        website: user.website,
        bio: user.bio,
        joinDate: user.joinDate,
        isVerified: user.isVerified,
      }
    });
  } catch (err) {
    console.error("Get profile error:", err);
    res.status(500).json({ message: "Server error while fetching profile" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Update fields
    const allowedFields = ['firstName', 'lastName', 'phone', 'company', 'position', 'website', 'bio'];
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    // Handle addresses
    if (req.body.addresses) {
      try {
        user.addresses = JSON.parse(req.body.addresses);
      } catch (parseError) {
        return res.status(400).json({ error: "Invalid addresses format" });
      }
    }

    // Handle profile picture
    if (req.file) {
      user.profilePicture = req.file.path;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        profilePicture: user.profilePicture,
        addresses: user.addresses,
        company: user.company,
        position: user.position,
        website: user.website,
        bio: user.bio,
      }
    });
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ message: "Server error while updating profile" });
  }
};

export const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetOtp = otp;
    user.resetOtpExpiry = Date.now() + 5 * 60 * 1000;
    await user.save();

    // Send password reset email
    await sendPasswordResetEmail(email, otp);

    res.status(200).json({ message: "OTP sent to your email" });
  } catch (error) {
    console.error("Password reset request error:", error);
    res.status(500).json({ message: "Server error while requesting password reset" });
  }
};

export const verifyResetOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    
    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    if (user.resetOtp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }
    
    if (Date.now() > user.resetOtpExpiry) {
      return res.status(400).json({ message: "OTP expired" });
    }

    user.resetOtp = null;
    user.resetOtpExpiry = null;
    await user.save();
    
    res.status(200).json({ 
      message: "OTP verified successfully",
      email: email
    });
  } catch (error) {
    console.error("Reset OTP verification error:", error);
    res.status(500).json({ message: "Server error while verifying reset OTP" });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({ message: "Email and new password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({ 
      message: "Password reset successfully",
      email: email
    });
  } catch (error) {
    console.error("Password reset error:", error);
    res.status(500).json({ message: "Server error while resetting password" });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current password and new password are required" });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isCurrentPasswordCorrect = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordCorrect) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({ message: "Password changed successfully" });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ message: "Server error while changing password" });
  }
};