const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploadMiddleware");
const {
  authMiddleware,
  adminMiddleware,
} = require("../middleware/authMiddleware");
const {
  getVCard,
  verifyPin,
  updateVCard,
  updateTheme,
  removeImage,
  createVCard,
} = require("../controllers/vcardController");

// পাবলিক এক্সেস
router.get("/:id", getVCard);
router.post("/:id/verify-pin", verifyPin);

router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  upload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "coverImage", maxCount: 1 },
    { name: "cvFile", maxCount: 1 },
  ]),
  createVCard,
);

router.put(
  "/:id",
  authMiddleware,
  upload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "coverImage", maxCount: 1 },
    { name: "cvFile", maxCount: 1 },
  ]),
  updateVCard,
);

router.patch("/:id/theme", updateTheme);
router.delete("/:id/remove-image", authMiddleware, removeImage);

module.exports = router;
