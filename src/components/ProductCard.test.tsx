import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/lib/prisma";

const sampleProduct: Product = {
  id: "1",
  name: "미니멀 화이트 머그컵",
  price: 12000,
  imageUrl: "/images/product-01.png",
  description:
    "군더더기 없는 깔끔한 디자인의 300ml 세라믹 머그컵입니다. 전자레인지와 식기세척기 사용이 가능합니다.",
};

describe("ProductCard 컴포넌트", () => {
  it("상품명을 카드 제목으로 표시한다", () => {
    // Given: 샘플 상품 데이터를 준비한다.
    render(<ProductCard product={sampleProduct} />);

    // When: 레벨 2 제목 역할로 상품명을 조회한다.
    const heading = screen.getByRole("heading", {
      level: 2,
      name: "미니멀 화이트 머그컵",
    });

    // Then: 상품명이 문서에 표시된다.
    expect(heading).toBeInTheDocument();
  });

  it("가격을 콤마가 포함된 원화 형식으로 표시한다", () => {
    // Given: 12000원 상품 카드를 렌더링한다.
    render(<ProductCard product={sampleProduct} />);

    // When: 포맷된 가격 텍스트를 조회한다.
    const priceText = screen.getByText("12,000원");

    // Then: 포맷된 가격이 문서에 표시된다.
    expect(priceText).toBeInTheDocument();
  });

  it("상품 이미지에 상품명을 대체 텍스트로 지정한다", () => {
    // Given: 샘플 상품 카드를 렌더링한다.
    render(<ProductCard product={sampleProduct} />);

    // When: 상품명 alt를 가진 이미지를 조회한다.
    const image = screen.getByRole("img", { name: "미니멀 화이트 머그컵" });

    // Then: 이미지가 문서에 표시된다.
    expect(image).toBeInTheDocument();
  });

  it("카드 전체 링크가 해당 상품 상세 경로를 가리킨다", () => {
    // Given: id가 1인 상품 카드를 렌더링한다.
    render(<ProductCard product={sampleProduct} />);

    // When: 카드 링크 요소를 조회한다.
    const link = screen.getByRole("link", { name: /미니멀 화이트 머그컵/ });

    // Then: /products/1 경로로 연결된다.
    expect(link).toHaveAttribute("href", "/products/1");
  });
});
