require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");

// Routes Import
const authRoutes = require("./routes/authRoutes");
const vcardRoutes = require("./routes/vcardRoutes");
const adminRoutes = require("./routes/adminRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

// Database Connection
connectDB();

// Middleware
app.set("trust proxy", 1);
app.use(helmet());
app.use(
  cors({
    origin: [process.env.FRONTEND_URL, "http://localhost:5174"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate Limiter
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use("/api/", limiter);

// --- ROUTES ---
app.use("/api/auth", authRoutes);
app.use("/api/vcards", vcardRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/order", orderRoutes);

// ✅ HEALTH ROUTE (সবার শেষে অথবা উপরে রাখা যায়)
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Server is healthy and running 🚀",
    timestamp: new Date(),
  });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: "Server Error" });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
