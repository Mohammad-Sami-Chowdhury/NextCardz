const express = require("express");
const { 
  getAdminOrders, 
  updateAdminOrderStatus, 
  deleteAdminOrder 
} = require("../controllers/orderController");

const router = express.Router();

// Admin Order Routes
router.get("/orders", getAdminOrders); 
router.put("/orders/:id/status", updateAdminOrderStatus);
router.delete("/orders/:id", deleteAdminOrder);

module.exports = router;