import express from "express";
import {
  signup,
  signin,
  verifyOtp,
  resendOtp,
  getProfile,
  updateProfile,
  requestPasswordReset,
  verifyResetOtp,
  resetPassword,
} from "../controller/authController.js";
import parser from "../config/multer.js";
import { protect } from "../middleware/protect.js";
const router = express.Router();

router.post("/signup", parser.single("profilePicture"), signup);
router.post("/signin", signin);
router.post("/verify-otp", verifyOtp);
router.post("/resend-otp", resendOtp);
router.get("/profile", protect, getProfile);
router.put("/profile", protect, parser.single("profileImage"), updateProfile);
router.post("/request-reset", requestPasswordReset);
router.post("/verify-reset-otp", verifyResetOtp);
router.post("/reset-password", resetPassword);

export default router;
