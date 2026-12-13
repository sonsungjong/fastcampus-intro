import { NextResponse } from "next/server";
import { getProducts, type ProductListResponse } from "@/lib/products";

// 빌드 시 정적 캐싱을 피하고 매 요청마다 SQLite의 최신 상품 목록을 조회한다.
export const dynamic = "force-dynamic";

/** 전체 상품 목록을 JSON으로 반환하는 GET /api/products 핸들러 */
export async function GET(): Promise<
  NextResponse<ProductListResponse | { error: string }>
> {
  try {
    const products = await getProducts();
    return NextResponse.json({ products }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "상품 목록을 불러오는 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }
}
