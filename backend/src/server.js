import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

import authRoutes from "./routes/auth.js";
import placesRoutes from "./routes/places.js";
import usersRoutes from "./routes/users.js";
import subscriptionsRoutes from "./routes/subscriptions.js";
import announcementsRoutes from "./routes/announcements.js";

const app = express();

app.use(
  cors({
    origin: [process.env.CLIENT_URL, process.env.ADMIN_URL],
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// Anti brute-force sur l'auth
app.use(
  "/api/auth",
  rateLimit({ windowMs: 15 * 60 * 1000, max: 50 })
);

app.use("/api/auth", authRoutes);
app.use("/api/places", placesRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/subscriptions", subscriptionsRoutes);
app.use("/api/announcements", announcementsRoutes);

app.get("/api/health", (_req, res) => res.json({ ok: true }));

// Handler d'erreurs centralisé
app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: err.message || "Erreur serveur" });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Mapstar API sur le port ${PORT}`));
