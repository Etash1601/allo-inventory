"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

interface Props {
  stockLevelId: string;
  productName: string;
  warehouseName: string;
}

export default function ReserveButton({ stockLevelId, productName, warehouseName }: Props) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  async function handleReserve() {
    setLoading(true);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stockLevelId, quantity: 1 }),
      });

      const data = await res.json();

      if (!res.ok) {
        // 409 — show the user clearly
        toast({
          title: res.status === 409 ? "Out of stock" : "Error",
          description: data.error,
          variant: "destructive",
        });
        return;
      }

      // Navigate to the reservation page
      router.push(`/reservations/${data.id}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button onClick={handleReserve} disabled={loading} size="sm">
      {loading ? "Reserving..." : "Reserve"}
    </Button>
  );
}