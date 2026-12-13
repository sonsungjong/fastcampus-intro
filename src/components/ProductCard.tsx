import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/prisma";

export interface ProductCardProps {
  product: Product;
}

/**
 * 상품 목록 그리드에 표시되는 개별 상품 카드.
 * 카드 전체가 상품 상세 페이지(/products/[id])로 이동하는 링크다.
 */
export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link href={`/products/${product.id}`} className="fcstore-product-card">
      <div className="fcstore-product-card__media">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="fcstore-product-card__image"
        />
      </div>
      <div className="fcstore-product-card__body">
        <h2 className="fcstore-product-card__title">{product.name}</h2>
        <p className="fcstore-product-card__price fcstore-price">
          {formatPrice(product.price)}
        </p>
      </div>
    </Link>
  );
}
