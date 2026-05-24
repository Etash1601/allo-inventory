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

  if (reservation.status !== "PENDING") {
    return NextResponse.json(
      { error: `Cannot release a ${reservation.status.toLowerCase()} reservation` },
      { status: 409 }
    );
  }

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

  return NextResponse.json({ success: true });
}