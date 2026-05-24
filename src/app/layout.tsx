import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Allo Inventory",
  description: "Inventory reservation platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <main className="min-h-screen bg-gray-50">
          <nav className="bg-white border-b px-6 py-4">
            <h1 className="text-xl font-semibold text-gray-900">Allo Inventory</h1>
          </nav>
          <div className="max-w-5xl mx-auto px-4 py-8">{children}</div>
        </main>
        <Toaster />
      </body>
    </html>
  );
}