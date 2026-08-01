import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const sub = await prisma.subscription.findUnique({ where: { userId: req.user.id } });
    res.json(sub);
  } catch (err) {
    next(err);
  }
});

// --- Admin : activer / désactiver / modifier le Premium d'un utilisateur ---
router.patch("/:userId", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { status, plan, expiresAt } = req.body; // status: FREE | PREMIUM | EXPIRED | CANCELLED
    const sub = await prisma.subscription.update({
      where: { userId: req.params.userId },
      data: {
        status,
        plan,
        expiresAt: expiresAt ? new Date(expiresAt) : undefined,
        startedAt: status === "PREMIUM" ? new Date() : undefined,
      },
    });
    res.json(sub);
  } catch (err) {
    next(err);
  }
});

// --- Webhook Stripe (à brancher quand le paiement est en place) ---
router.post("/webhook", async (req, res) => {
  // const event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  // switch (event.type) {
  //   case "checkout.session.completed": passer l'utilisateur en PREMIUM
  //   case "customer.subscription.deleted": repasser en FREE
  // }
  res.json({ received: true });
});

export default router;
