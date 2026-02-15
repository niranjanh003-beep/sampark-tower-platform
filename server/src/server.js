import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

// 🔐 Routes
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import farmRoutes from "./routes/farmRoutes.js";
import towerRoutes from "./routes/towerRoutes.js";
import weatherRoutes from "./routes/weatherRoutes.js";
import sensorRoutes from "./routes/sensorRoutes.js";
import alertRoutes from "./routes/alertRoutes.js";
import pumpRoutes from "./routes/pumpRoutes.js";
import readingRoutes from "./routes/readingRoutes.js";
import ruleRoutes from "./routes/ruleRoutes.js";
import pumpLogRoutes from "./routes/pumpLogRoutes.js";
import pumpScheduleRoutes from "./routes/pumpScheduleRoutes.js";
import { startScheduleRunner } from "./services/scheduleRunner.js";
import { startPumpSafetyRunner } from "./services/pumpSafetyRunner.js";
import { startTowerHealthRunner } from "./services/towerHealthRunner.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import routes from "./routes/index.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config();

const app = express();

// ===============================
// MIDDLEWARE (ORDER MATTERS)
// ===============================
app.use(cors());
app.use(express.json()); // 🔥 MUST be before routes

// ===============================
// ROUTES
// ===============================

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/farms", farmRoutes);
app.use("/api/towers", towerRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/sensors", sensorRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/pumps", pumpRoutes);
app.use("/api/readings", readingRoutes);
app.use("/api/rules", ruleRoutes);
app.use("/api/pump-logs", pumpLogRoutes);
app.use("/api/pump-schedules", pumpScheduleRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api", routes);
app.use("/api/admin", adminRoutes);

// ===============================
// HEALTH CHECK
// ===============================
app.get("/", (req, res) => {
  res.send("Sampark Tower Backend Running 🚜");
});
startScheduleRunner();
startPumpSafetyRunner();
startTowerHealthRunner();
// ===============================
// DB + SERVER START
// ===============================
connectDB();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
export default app;