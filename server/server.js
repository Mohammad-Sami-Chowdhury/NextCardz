import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./routes/authRoute.js";
import productRoute from "./routes/productRoute.js";
import orderRoute from "./routes/orderRoutes.js";
import contactRoute from "./routes/contactRoute.js";

dotenv.config();
const app = express();

// CORS configuration - MUST come before routes
app.use(
  cors({
    origin: ["http://localhost:3000", "https://nextcardz.vercel.app", "https://nextcardz.com", "https://www.nextcardz.com"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Body parser
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoute);
app.use("/api/orders", orderRoute);
app.use("/api/contact", contactRoute);

// Health
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Server is healthy and running 🚀",
    timestamp: new Date(),
  });
});

// MongoDB connection

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
