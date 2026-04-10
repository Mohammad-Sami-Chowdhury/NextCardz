const express = require("express");
const router = express.Router();
const {
  getAllVCards,
  getStats,
  deleteVCard,
} = require("../controllers/adminController");

router.get("/vcards", getAllVCards);
router.get("/stats", getStats);
router.delete("/vcards/:id", deleteVCard);

module.exports = router;
