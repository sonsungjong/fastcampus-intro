import type { Metadata } from "next";
import { ProductCard } from "@/components/ProductCard";
import { Container } from "@/components/ui";
import { getProducts } from "@/lib/products";

// DB에 저장된 최신 상품 목록을 매 요청마다 조회한다.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "상품 목록 | 패캠 스토어",
  description: "패캠 스토어의 전체 상품 목록을 확인해 보세요.",
};

/** 판매 중인 전체 상품을 반응형 그리드로 표시하는 상품 목록 페이지 */
export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <Container
      as="section"
      aria-labelledby="products-heading"
      className="fcstore-page-section"
    >
      <h1 id="products-heading" className="fcstore-page-title">
        상품 목록
      </h1>
      {products.length === 0 ? (
        <p className="fcstore-empty-state">등록된 상품이 없습니다.</p>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 fcstore-product-grid">
          {products.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
