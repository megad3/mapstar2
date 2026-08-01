import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("admin1234", 12);
  await prisma.user.upsert({
    where: { email: "admin@mapstar.fr" },
    update: {},
    create: {
      name: "Admin Mapstar",
      email: "admin@mapstar.fr",
      passwordHash: adminPassword,
      role: "ADMIN",
      provider: "EMAIL",
      subscription: { create: { status: "PREMIUM" } },
    },
  });

  const placeCount = await prisma.place.count();
  if (placeCount > 0) {
    console.log("Des lieux existent déjà, seed des lieux ignoré.");
    return;
  }

  const places = [
    {
      name: "Dune du Pilat",
      description: "La plus haute dune de sable d'Europe, vue imprenable sur le bassin d'Arcachon.",
      category: "NATURE",
      address: "Route de Biscarrosse",
      city: "La Teste-de-Buch",
      latitude: 44.5871,
      longitude: -1.2144,
      priceLevel: 0,
    },
    {
      name: "Refuge du Grenairon",
      description: "Refuge de montagne au cœur du massif du Chablais, en Haute-Savoie.",
      category: "NATURE",
      address: "Sentier du Grenairon",
      city: "Bernex",
      latitude: 46.313,
      longitude: 6.7,
      priceLevel: 2,
    },
    {
      name: "Musée du Louvre",
      description: "Le plus grand musée d'art du monde, au cœur de Paris.",
      category: "CULTURE",
      address: "Rue de Rivoli",
      city: "Paris",
      latitude: 48.8606,
      longitude: 2.3376,
      priceLevel: 3,
    },
  ];

  for (const place of places) {
    await prisma.place.create({ data: place });
  }

  await prisma.announcement.create({
    data: {
      title: "Bienvenue sur Mapstar ✨",
      body: "Découvre les meilleures activités près de chez toi. Active ta position pour commencer.",
      audience: "all",
    },
  });

  console.log("Seed terminé. Connexion admin : admin@mapstar.fr / admin1234");
}

main().finally(() => prisma.$disconnect());
