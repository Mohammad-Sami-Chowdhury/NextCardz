import express from "express";
import {
  createOrder,
  getOrders,
  getOrderById,
  uploadDesign,
} from "../controller/orderController.js";
import { protect } from "../middleware/protect.js";
import designParser from "../config/multerDesign.js";

const router = express.Router();

// Order routes
router.post("/", protect, createOrder);
router.post('/upload', protect, designParser.single('design'), uploadDesign);
router.get("/", protect, getOrders);
router.get("/:id", protect, getOrderById);

export default router;
