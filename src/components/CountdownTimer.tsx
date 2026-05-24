"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  expiresAt: string;
}

function getTimeLeft(expiresAt: string) {
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return null;
  const minutes = Math.floor(diff / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { minutes, seconds };
}

export default function CountdownTimer({ expiresAt }: Props) {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft(expiresAt));
  const router = useRouter();

  useEffect(() => {
    const interval = setInterval(() => {
      const t = getTimeLeft(expiresAt);
      setTimeLeft(t);
      if (!t) {
        clearInterval(interval);
        router.refresh(); // re-fetch server data to show expired state
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt, router]);

  if (!timeLeft) {
    return <p className="text-red-600 font-bold">Expired</p>;
  }

  return (
    <p className="text-2xl font-mono font-bold text-amber-700">
      {String(timeLeft.minutes).padStart(2, "0")}:
      {String(timeLeft.seconds).padStart(2, "0")}
    </p>
  );
}