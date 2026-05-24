"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

interface Props {
  reservationId: string;
}

export default function ReservationActions({ reservationId }: Props) {
  const [loading, setLoading] = useState<"confirm" | "cancel" | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  async function handleAction(action: "confirm" | "release") {
    setLoading(action === "confirm" ? "confirm" : "cancel");
    try {
      const res = await fetch(`/api/reservations/${reservationId}/${action}`, {
        method: "POST",
      });

      const data = await res.json();

      if (!res.ok) {
        toast({
          title: res.status === 410 ? "Reservation expired" : "Error",
          description: data.error,
          variant: "destructive",
        });
      } else {
        toast({
          title: action === "confirm" ? "Purchase confirmed!" : "Reservation cancelled",
          description:
            action === "confirm"
              ? "Your order is being processed."
              : "Stock has been released.",
        });
      }

      router.refresh(); // update the page state without a full reload
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex gap-3 pt-2">
      <Button
        onClick={() => handleAction("confirm")}
        disabled={loading !== null}
        className="flex-1"
      >
        {loading === "confirm" ? "Processing..." : "Confirm purchase"}
      </Button>
      <Button
        onClick={() => handleAction("release")}
        disabled={loading !== null}
        variant="outline"
        className="flex-1"
      >
        {loading === "cancel" ? "Cancelling..." : "Cancel"}
      </Button>
    </div>
  );
}