export type ReservationStatus = "PENDING" | "CONFIRMED" | "RELEASED";

export interface ProductWithStock {
  id: string;
  name: string;
  description: string | null;
  stockLevels: {
    id: string;
    total: number;
    reserved: number;
    available: number;
    warehouse: {
      id: string;
      name: string;
      location: string;
    };
  }[];
}