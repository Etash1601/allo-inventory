import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withLock } from "@/lib/lock";

const RESERVATION_TTL_MINUTES = 10;

const ReserveSchema = z.object({
  stockLevelId: z.string(),
  quantity: z.number().int().positive(),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = ReserveSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { stockLevelId, quantity } = parsed.data;

  try {
    // Acquire a lock specific to this stock level
    // Any concurrent request for the same stockLevelId will wait or fail
    const reservation = await withLock(`stock:${stockLevelId}`, async () => {
      // Now we're inside the lock — no other request can be here simultaneously
      const stockLevel = await prisma.stockLevel.findUnique({
        where: { id: stockLevelId },
      });

      if (!stockLevel) {
        throw new Error("NOT_FOUND");
      }

      const available = stockLevel.total - stockLevel.reserved;

      if (available < quantity) {
        throw new Error("INSUFFICIENT_STOCK");
      }

      // Atomic: increment reserved AND create reservation in a transaction
      const [, newReservation] = await prisma.$transaction([
        prisma.stockLevel.update({
          where: { id: stockLevelId },
          data: { reserved: { increment: quantity } },
        }),
        prisma.reservation.create({
          data: {
            stockLevelId,
            quantity,
            status: "PENDING",
            expiresAt: new Date(Date.now() + RESERVATION_TTL_MINUTES * 60 * 1000),
          },
        }),
      ]);

      return newReservation;
    });

    return NextResponse.json(reservation, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "UNKNOWN";
    
    if (message === "INSUFFICIENT_STOCK") {
      return NextResponse.json(
        { error: "Not enough stock available" },
        { status: 409 }
      );
    }
    if (message === "NOT_FOUND") {
      return NextResponse.json({ error: "Stock level not found" }, { status: 404 });
    }
    if (message.includes("lock")) {
      return NextResponse.json(
        { error: "System busy, please retry" },
        { status: 503 }
      );
    }

    console.error("[POST /api/reservations]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}