import { ButtonLink, Container } from "@/components/ui";

/** 존재하지 않는 상품 id 접근 시 표시되는 한글 404 안내 화면 */
export default function ProductNotFoundPage() {
  return (
    <Container
      as="section"
      aria-labelledby="product-not-found-heading"
      className="fcstore-page-section"
    >
      <div className="fcstore-not-found">
        <p className="fcstore-not-found__code">404</p>
        <h1
          id="product-not-found-heading"
          className="fcstore-not-found__title"
        >
          상품을 찾을 수 없습니다
        </h1>
        <p className="fcstore-not-found__description">
          요청하신 상품이 존재하지 않거나 삭제되었습니다.
        </p>
        <ButtonLink href="/products" variant="primary">
          목록으로 돌아가기
        </ButtonLink>
      </div>
    </Container>
  );
}
