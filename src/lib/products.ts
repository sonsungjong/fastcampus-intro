import { prisma, type Product } from "@/lib/prisma";

/** 상품 목록 API 응답 형태 */
export interface ProductListResponse {
  products: Product[];
}

/** DB에 저장된 전체 상품 목록을 id 오름차순으로 조회한다. */
export async function getProducts(): Promise<Product[]> {
  return prisma.product.findMany({
    orderBy: { id: "asc" },
  });
}
