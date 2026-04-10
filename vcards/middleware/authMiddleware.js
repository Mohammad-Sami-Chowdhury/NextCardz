const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token)
      return res
        .status(401)
        .json({ success: false, message: "No token provided" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // PIN দিয়ে ঢোকার ক্ষেত্রে
    if (decoded.vcardId && decoded.purpose === "edit") {
      req.user = { _id: decoded.vcardId, role: "vcard-editor" };
      return next();
    }

    // Admin বা Logged in ইউজারের ক্ষেত্রে
    if (decoded.userId) {
      const user = await User.findById(decoded.userId);
      if (!user)
        return res
          .status(401)
          .json({ success: false, message: "User not found" });

      req.user = user; // এখানে ইউজারের ডাটাবেজ রোল (admin/user) চলে আসবে
      return next();
    }

    return res
      .status(401)
      .json({ success: false, message: "Invalid Token Structure" });
  } catch (error) {
    const message =
      error.name === "TokenExpiredError" ? "Token expired" : "Invalid token";
    return res.status(401).json({ success: false, message });
  }
};

const adminMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: `Access denied. Admins only.`,
    });
  }
  next();
};

module.exports = { authMiddleware, adminMiddleware };
