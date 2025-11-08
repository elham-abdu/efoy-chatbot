import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import chatRoutes from "./routes/chatRoutes.js";
import pool from "./db.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ✅ MIDDLEWARE ORDER IS CRITICAL - express.json() MUST come first
app.use(cors());
app.use(express.json()); // This parses JSON bodies

// Now mount routes AFTER body parsing middleware
app.use("/api/chat", chatRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("🚀 Backend server is running!");
});

// Test DB connection
pool.query("SELECT NOW()", (err, result) => {
  if (err) console.error("DB connection error:", err);
  else console.log("DB connected! Time:", result.rows[0].now);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});