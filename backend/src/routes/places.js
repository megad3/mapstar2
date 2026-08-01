import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = Router();

// Distance haversine en km entre deux points GPS
function distanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// GET /api/places?lat=..&lng=..&radiusKm=..&category=..&maxPrice=..
router.get("/", async (req, res, next) => {
  try {
    const { lat, lng, radiusKm = 20, category, maxPrice, city } = req.query;

    const where = {
      isPublished: true,
      ...(category ? { category } : {}),
      ...(maxPrice !== undefined ? { priceLevel: { lte: Number(maxPrice) } } : {}),
      ...(city ? { city: { contains: city, mode: "insensitive" } } : {}),
    };

    let places = await prisma.place.findMany({ where });

    if (lat && lng) {
      const la = Number(lat), lo = Number(lng), r = Number(radiusKm);
      places = places
        .map((p) => ({ ...p, distanceKm: distanceKm(la, lo, p.latitude, p.longitude) }))
        .filter((p) => p.distanceKm <= r)
        .sort((a, b) => a.distanceKm - b.distanceKm);
    }

    res.json(places);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const place = await prisma.place.findUnique({ where: { id: req.params.id } });
    if (!place) return res.status(404).json({ error: "Lieu introuvable" });
    res.json(place);
  } catch (err) {
    next(err);
  }
});

const placeSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(10),
  category: z.enum(["RESTAURANT", "NATURE", "CULTURE", "SPORT", "NIGHTLIFE", "FAMILLE", "EVENEMENT"]),
  address: z.string(),
  city: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  priceLevel: z.number().min(0).max(4).default(0),
  imageUrl: z.string().url().optional(),
  isPremiumOnly: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

// --- Réservé admin : créer / modifier / supprimer ---
router.post("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const data = placeSchema.parse(req.body);
    const place = await prisma.place.create({ data });
    res.status(201).json(place);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const data = placeSchema.partial().parse(req.body);
    const place = await prisma.place.update({ where: { id: req.params.id }, data });
    res.json(place);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    await prisma.place.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
