import { prisma } from "@/lib/prisma";
import ReserveButton from "@/components/ReserveButton";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic"; // always fetch fresh data

async function getProducts() {
  const products = await prisma.product.findMany({
    include: {
      stockLevels: {
        include: { warehouse: true },
      },
    },
  });

  return products.map((p) => ({
    ...p,
    stockLevels: p.stockLevels.map((sl) => ({
      ...sl,
      available: sl.total - sl.reserved,
    })),
  }));
}

export default async function HomePage() {
  const products = await getProducts();

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Products</h2>
      <div className="grid gap-6">
        {products.map((product) => (
          <Card key={product.id}>
            <CardHeader>
              <CardTitle>{product.name}</CardTitle>
              {product.description && (
                <p className="text-sm text-gray-500">{product.description}</p>
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {product.stockLevels.map((sl) => (
                  <div
                    key={sl.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-sm">{sl.warehouse.name}</p>
                      <p className="text-xs text-gray-500">{sl.warehouse.location}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={sl.available > 0 ? "default" : "destructive"}>
                        {sl.available} available
                      </Badge>
                      {sl.available > 0 && (
                        <ReserveButton
                          stockLevelId={sl.id}
                          productName={product.name}
                          warehouseName={sl.warehouse.name}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}