import "dotenv/config";
import { defineConfig } from "prisma/config";

// Migratsiyalar uchun Neon'ning "direct" (pooler'siz) manzili afzal; bo'lmasa DATABASE_URL ishlatiladi.
export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
});