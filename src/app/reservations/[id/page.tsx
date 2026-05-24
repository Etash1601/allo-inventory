import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import ReservationActions from "@/components/ReservationActions";
import CountdownTimer from "@/components/CountdownTimer";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

async function getReservation(id: string) {
  const reservation = await prisma.reservation.findUnique({
    where: { id },
    include: {
      stockLevel: {
        include: {
          product: true,
          warehouse: true,
        },
      },
    },
  });
  return reservation;
}

const statusColors: Record<string, "default" | "destructive" | "secondary"> = {
  PENDING: "default",
  CONFIRMED: "secondary",
  RELEASED: "destructive",
};

export default async function ReservationPage({ params }: { params: { id: string } }) {
  const reservation = await getReservation(params.id);

  if (!reservation) notFound();

  const isExpired =
    reservation.status === "PENDING" && reservation.expiresAt < new Date();

  return (
    <div className="max-w-lg mx-auto">
      <h2 className="text-2xl font-bold mb-6">Reservation Details</h2>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{reservation.stockLevel.product.name}</CardTitle>
            <Badge variant={statusColors[reservation.status]}>
              {isExpired ? "EXPIRED" : reservation.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Warehouse</p>
              <p className="font-medium">{reservation.stockLevel.warehouse.name}</p>
            </div>
            <div>
              <p className="text-gray-500">Quantity</p>
              <p className="font-medium">{reservation.quantity}</p>
            </div>
            <div>
              <p className="text-gray-500">Reservation ID</p>
              <p className="font-mono text-xs">{reservation.id}</p>
            </div>
          </div>

          {reservation.status === "PENDING" && !isExpired && (
            <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
              <p className="text-sm text-amber-700 mb-2">Time remaining to complete purchase:</p>
              <CountdownTimer expiresAt={reservation.expiresAt.toISOString()} />
            </div>
          )}

          {isExpired && (
            <div className="p-4 bg-red-50 rounded-lg border border-red-200">
              <p className="text-sm text-red-700">
                This reservation has expired. The stock has been released.
              </p>
            </div>
          )}

          {reservation.status === "CONFIRMED" && (
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm text-green-700">
                Purchase confirmed! Your order is being processed.
              </p>
            </div>
          )}

          {reservation.status === "PENDING" && !isExpired && (
            <ReservationActions reservationId={reservation.id} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}