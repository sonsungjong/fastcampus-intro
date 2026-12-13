import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ButtonLink, Container } from "@/components/ui";
import { formatPrice } from "@/lib/format";
import { getProductById } from "@/lib/products";

// DB에 저장된 최신 상품 정보를 매 요청마다 조회한다.
export const dynamic = "force-dynamic";

export interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

/** 상품 상세 페이지의 동적 메타데이터를 생성한다. */
export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    return {
      title: "상품을 찾을 수 없습니다 | 패캠 스토어",
      description: "요청하신 상품을 찾을 수 없습니다.",
    };
  }

  return {
    title: `${product.name} | 패캠 스토어`,
    description: product.description,
  };
}

/** 개별 상품의 이미지, 이름, 가격, 설명을 표시하는 상품 상세 페이지 */
export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  return (
    <Container
      as="section"
      aria-labelledby="product-detail-heading"
      className="fcstore-page-section"
    >
      <article className="grid grid-cols-1 lg:grid-cols-2 fcstore-product-detail">
        <div className="fcstore-product-detail__media">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="fcstore-product-detail__image"
          />
        </div>

        <div className="fcstore-product-detail__info">
          <div className="fcstore-product-detail__header">
            <h1
              id="product-detail-heading"
              className="fcstore-product-detail__title"
            >
              {product.name}
            </h1>
            <p className="fcstore-product-detail__price fcstore-price">
              {formatPrice(product.price)}
            </p>
          </div>

          <hr className="fcstore-product-detail__divider" />

          <p className="fcstore-product-detail__description">
            {product.description}
          </p>

          <div className="fcstore-product-detail__actions">
            <ButtonLink href="/products" variant="secondary">
              목록으로 돌아가기
            </ButtonLink>
          </div>
        </div>
      </article>
    </Container>
  );
}
