import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = Router();

// Annonce active la plus récente (pour le bandeau au premier lancement)
router.get("/latest", async (req, res, next) => {
  try {
    const announcement = await prisma.announcement.findFirst({
      where: { isActive: true, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] },
      orderBy: { createdAt: "desc" },
    });
    res.json(announcement);
  } catch (err) {
    next(err);
  }
});

router.post("/:id/read", requireAuth, async (req, res, next) => {
  try {
    await prisma.announcementRead.upsert({
      where: { userId_announcementId: { userId: req.user.id, announcementId: req.params.id } },
      create: { userId: req.user.id, announcementId: req.params.id },
      update: {},
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// --- Admin : créer / lister / désactiver des annonces ---
router.get("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const announcements = await prisma.announcement.findMany({ orderBy: { createdAt: "desc" } });
    res.json(announcements);
  } catch (err) {
    next(err);
  }
});

router.post("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { title, body, audience, expiresAt } = req.body;
    const announcement = await prisma.announcement.create({
      data: { title, body, audience: audience || "all", expiresAt: expiresAt ? new Date(expiresAt) : null },
    });
    res.status(201).json(announcement);
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const announcement = await prisma.announcement.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json(announcement);
  } catch (err) {
    next(err);
  }
});

export default router;
