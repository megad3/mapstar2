import { PrismaClient } from "@prisma/client";

// Singleton pour éviter d'ouvrir trop de connexions en dev (hot reload)
export const prisma = globalThis.__prisma__ || new PrismaClient();
if (process.env.NODE_ENV !== "production") globalThis.__prisma__ = prisma;
