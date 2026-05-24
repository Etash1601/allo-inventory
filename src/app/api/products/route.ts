import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const products = await prisma.product.findMany({
    include: {
      stockLevels: {
        include: { warehouse: true },
      },
    },
  });

  // Compute available = total - reserved for each stock level
  const result = products.map((p) => ({
    ...p,
    stockLevels: p.stockLevels.map((sl) => ({
      ...sl,
      available: sl.total - sl.reserved,
    })),
  }));

  return NextResponse.json(result);
}