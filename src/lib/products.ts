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

/** id에 해당하는 단일 상품을 조회한다. 존재하지 않으면 null을 반환한다. */
export async function getProductById(id: string): Promise<Product | null> {
  return prisma.product.findUnique({
    where: { id },
  });
}
