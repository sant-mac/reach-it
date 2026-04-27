import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import habitRoutes from "./routes/habits.js";
import adminRoutes from "./routes/admin.js";
import profileRoutes from "./routes/profile.js";

const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173"],
  })
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/auth", authRoutes);
app.use("/habits", habitRoutes);
app.use("/admin", adminRoutes);
app.use("/profile", profileRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Error interno del servidor" });
});

export default app;
