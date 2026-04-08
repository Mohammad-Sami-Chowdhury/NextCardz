const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploadMiddleware");
const { authMiddleware, adminMiddleware } = require("../middleware/authMiddleware");
const { 
  getVCard, 
  createVCard, 
  verifyPin, 
  updateVCard, 
  updateTheme, 
  removeImage 
} = require("../controllers/vcardController");

// Public Access
router.get("/:id", getVCard);

// PIN Verification
router.post("/:id/verify-pin", verifyPin);

// Theme Update
router.patch("/:id/theme", updateTheme);

// --- Protected Routes ---

// Create VCard (Admin)
router.post(
  "/", 
  authMiddleware, 
  adminMiddleware, 
  upload.fields([
    { name: "profileImage", maxCount: 1 }, 
    { name: "coverImage", maxCount: 1 },
    { name: "cvFile", maxCount: 1 } // 🔥 FIX: Ensure this line exists
  ]), 
  createVCard
);

// Update VCard (Edit Token)
router.put(
  "/:id", 
  authMiddleware, 
  upload.fields([
    { name: "profileImage", maxCount: 1 }, 
    { name: "coverImage", maxCount: 1 },
    { name: "cvFile", maxCount: 1 } // 🔥 FIX: Ensure this line exists
  ]), 
  updateVCard
);

// Remove File
router.delete("/:id/remove-image", authMiddleware, removeImage);

module.exports = router;