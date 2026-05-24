import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const reservation = await prisma.reservation.findUnique({
    where: { id: params.id },
  });

  if (!reservation) {
    return NextResponse.json({ error: "Reservation not found" }, { status: 404 });
  }

  // 410 Gone — reservation has expired
  if (reservation.status === "PENDING" && reservation.expiresAt < new Date()) {
    // Also release the hold while we're here (lazy cleanup)
    await prisma.$transaction([
      prisma.reservation.update({
        where: { id: params.id },
        data: { status: "RELEASED" },
      }),
      prisma.stockLevel.update({
        where: { id: reservation.stockLevelId },
        data: { reserved: { decrement: reservation.quantity } },
      }),
    ]);
    return NextResponse.json({ error: "Reservation has expired" }, { status: 410 });
  }

  if (reservation.status !== "PENDING") {
    return NextResponse.json(
      { error: `Reservation is already ${reservation.status.toLowerCase()}` },
      { status: 409 }
    );
  }

  // Confirm: decrement reserved (hold is gone), do NOT decrement total
  // (total tracks physical units — they're still in the warehouse, just sold)
  // In a real system you'd have a separate "sold" counter
  const updated = await prisma.$transaction([
    prisma.reservation.update({
      where: { id: params.id },
      data: { status: "CONFIRMED" },
    }),
    prisma.stockLevel.update({
      where: { id: reservation.stockLevelId },
      data: {
        reserved: { decrement: reservation.quantity },
        total: { decrement: reservation.quantity }, // permanently reduce stock
      },
    }),
  ]);

  return NextResponse.json(updated[0]);
}