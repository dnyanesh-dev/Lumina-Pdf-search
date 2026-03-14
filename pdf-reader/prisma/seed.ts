// prisma/seed.ts
// Optional seed script — run with: npx prisma db seed
// Adds no real data since PDFs must be uploaded by users.
// Extend this to add test fixtures if needed.

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seed script running...");
  console.log("ℹ️  No seed data to insert — upload PDFs via the UI to get started.");
  console.log("✅ Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
