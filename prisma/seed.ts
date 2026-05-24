import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Create warehouses
  const mumbai = await prisma.warehouse.create({
    data: { name: "Mumbai Central", location: "Mumbai, MH" },
  });
  const delhi = await prisma.warehouse.create({
    data: { name: "Delhi North", location: "New Delhi, DL" },
  });

  // Create products
  const headphones = await prisma.product.create({
    data: {
      name: "Wireless Headphones",
      description: "Noise-cancelling, 30hr battery",
      stockLevels: {
        create: [
          { warehouseId: mumbai.id, total: 5, reserved: 0 },
          { warehouseId: delhi.id, total: 3, reserved: 0 },
        ],
      },
    },
  });

  const watch = await prisma.product.create({
    data: {
      name: "Smart Watch Pro",
      description: "Health tracking, GPS, AMOLED",
      stockLevels: {
        create: [
          { warehouseId: mumbai.id, total: 2, reserved: 0 },
          { warehouseId: delhi.id, total: 8, reserved: 0 },
        ],
      },
    },
  });

  const speaker = await prisma.product.create({
    data: {
      name: "Portable Speaker",
      description: "Waterproof, 360° sound",
      stockLevels: {
        create: [
          { warehouseId: mumbai.id, total: 1, reserved: 0 }, // only 1 unit — good for testing race condition
          { warehouseId: delhi.id, total: 4, reserved: 0 },
        ],
      },
    },
  });

  console.log("✅ Seeded:", { headphones, watch, speaker });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());