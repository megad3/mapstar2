import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { OAuth2Client } from "google-auth-library";
import { prisma } from "../lib/prisma.js";

const router = Router();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

function signAccessToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.ACCESS_TOKEN_TTL || "15m",
  });
}

async function issueRefreshToken(user, res) {
  const token = jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: `${process.env.REFRESH_TOKEN_TTL_DAYS || 30}d`,
  });
  const expiresAt = new Date(
    Date.now() + Number(process.env.REFRESH_TOKEN_TTL_DAYS || 30) * 86400000
  );
  await prisma.refreshToken.create({ data: { token, userId: user.id, expiresAt } });

  res.cookie("mapstar_refresh", token, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: expiresAt.getTime() - Date.now(),
  });
}

// --- Inscription par email ---
const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  rememberMe: z.boolean().optional(),
});

router.post("/register", async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) return res.status(409).json({ error: "Cet email est déjà utilisé" });

    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
        provider: "EMAIL",
        rememberMe: !!data.rememberMe,
        subscription: { create: { status: "FREE" } },
      },
    });

    if (data.rememberMe) await issueRefreshToken(user, res);
    res.status(201).json({ accessToken: signAccessToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

// --- Connexion par email ---
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
  rememberMe: z.boolean().optional(),
});

router.post("/login", async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: data.email } });
    if (!user || !user.passwordHash)
      return res.status(401).json({ error: "Identifiants incorrects" });

    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: "Identifiants incorrects" });

    if (data.rememberMe) await issueRefreshToken(user, res);
    res.json({ accessToken: signAccessToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

// --- Connexion Google ---
router.post("/google", async (req, res, next) => {
  try {
    const { idToken, rememberMe } = req.body;
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    let user = await prisma.user.findUnique({ where: { googleId: payload.sub } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          name: payload.name,
          email: payload.email,
          googleId: payload.sub,
          avatarUrl: payload.picture,
          provider: "GOOGLE",
          emailVerified: true,
          subscription: { create: { status: "FREE" } },
        },
      });
    }

    if (rememberMe) await issueRefreshToken(user, res);
    res.json({ accessToken: signAccessToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

// --- Auth par téléphone : envoi OTP ---
router.post("/phone/send-otp", async (req, res, next) => {
  try {
    const { phone } = req.body;
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // TODO: brancher un vrai provider SMS (Twilio/Vonage) ici avec SMS_PROVIDER_API_KEY
    // await smsProvider.send(phone, `Votre code Mapstar : ${code}`);
    await prisma.$executeRawUnsafe(
      `-- stocker le code dans une table OTP dédiée avec expiration courte (5 min)`
    );

    console.log(`[DEV] Code OTP pour ${phone} : ${code}`);
    res.json({ sent: true });
  } catch (err) {
    next(err);
  }
});

router.post("/phone/verify-otp", async (req, res, next) => {
  try {
    const { phone, code, name, rememberMe } = req.body;
    // TODO: vérifier le code stocké contre celui reçu
    if (!code || code.length !== 6) return res.status(400).json({ error: "Code invalide" });

    let user = await prisma.user.findUnique({ where: { phone } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          name: name || "Utilisateur",
          phone,
          provider: "PHONE",
          subscription: { create: { status: "FREE" } },
        },
      });
    }

    if (rememberMe) await issueRefreshToken(user, res);
    res.json({ accessToken: signAccessToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

// --- Rafraîchissement silencieux (persistance de session) ---
router.get("/refresh", async (req, res) => {
  const token = req.cookies?.mapstar_refresh;
  if (!token) return res.status(401).json({ error: "Aucune session" });

  try {
    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const stored = await prisma.refreshToken.findUnique({ where: { token } });
    if (!stored || stored.expiresAt < new Date())
      return res.status(401).json({ error: "Session expirée" });

    const user = await prisma.user.findUnique({ where: { id: payload.id } });
    if (!user) return res.status(401).json({ error: "Utilisateur introuvable" });

    res.json({ accessToken: signAccessToken(user), user: publicUser(user) });
  } catch {
    res.status(401).json({ error: "Session invalide" });
  }
});

router.post("/logout", async (req, res) => {
  const token = req.cookies?.mapstar_refresh;
  if (token) await prisma.refreshToken.deleteMany({ where: { token } }).catch(() => {});
  res.clearCookie("mapstar_refresh");
  res.json({ ok: true });
});

function publicUser(user) {
  const { passwordHash, ...safe } = user;
  return safe;
}

export default router;
