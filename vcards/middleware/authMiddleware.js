const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ success: false, message: "No token provided" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ১. পিন দিয়ে লগইন করা ইউজারদের জন্য স্পেশাল চেক
    if (decoded.vcardId && decoded.purpose === "edit") {
      req.user = { _id: decoded.vcardId, role: "vcard-editor" }; // সাময়িকভাবে একটি রোল দেওয়া
      return next();
    }

    // ২. নরমাল ইউজার বা অ্যাডমিন চেক (আপনার Login/Register থেকে আসা টোকেন)
    if (decoded.userId) {
      const user = await User.findById(decoded.userId);
      if (!user) return res.status(401).json({ success: false, message: "User not found" });
      
      req.user = user; // এখানে পুরো ইউজার অবজেক্ট (id, name, email, role) সেট হয়ে যাবে
      return next();
    }

    return res.status(401).json({ success: false, message: "Invalid Token Structure" });

  } catch (error) {
    // টোকেন এক্সপায়ার হলে বা সিক্রেট কি না মিললে এখানে আসবে
    const message = error.name === "TokenExpiredError" ? "Token expired" : "Invalid token";
    return res.status(401).json({ success: false, message });
  }
};

const adminMiddleware = (req, res, next) => {
  // আগের ভুলের সমাধান: এখানে নিশ্চিত করা হচ্ছে যে req.user আছে এবং তার role 'admin'
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ 
      success: false, 
      message: `Admin access required. Your role: ${req.user?.role || 'Guest'}` 
    });
  }
  next();
};

module.exports = { authMiddleware, adminMiddleware };