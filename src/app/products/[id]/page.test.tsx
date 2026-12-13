import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Product } from "@/lib/prisma";

const { notFoundMock } = vi.hoisted(() => ({
  notFoundMock: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

vi.mock("next/navigation", () => ({
  notFound: notFoundMock,
}));

vi.mock("@/lib/products", () => ({
  getProductById: vi.fn(),
}));

import ProductDetailPage, {
  generateMetadata,
} from "@/app/products/[id]/page";
import { getProductById } from "@/lib/products";

const sampleProduct: Product = {
  id: "1",
  name: "미니멀 화이트 머그컵",
  price: 12000,
  imageUrl: "/images/product-01.png",
  description:
    "군더더기 없는 깔끔한 디자인의 300ml 세라믹 머그컵입니다. 전자레인지와 식기세척기 사용이 가능해 관리가 간편합니다.",
};

describe("상품 상세 페이지", () => {
  it("상품명을 레벨 1 제목으로 표시한다", async () => {
    // Given: id가 1인 상품이 데이터베이스에 존재한다.
    vi.mocked(getProductById).mockResolvedValue(sampleProduct);

    // When: 상품 상세 페이지를 렌더링한다.
    render(await ProductDetailPage({ params: Promise.resolve({ id: "1" }) }));

    // Then: 레벨 1 제목으로 상품명이 표시된다.
    expect(
      screen.getByRole("heading", { level: 1, name: "미니멀 화이트 머그컵" }),
    ).toBeInTheDocument();
  });

  it("가격을 콤마가 포함된 한글 원화 형식으로 표시한다", async () => {
    // Given: 가격이 12000원인 상품이 조회된다.
    vi.mocked(getProductById).mockResolvedValue(sampleProduct);

    // When: 상품 상세 페이지를 렌더링한다.
    render(await ProductDetailPage({ params: Promise.resolve({ id: "1" }) }));

    // Then: 12,000원 형식으로 가격이 표시된다.
    expect(screen.getByText("12,000원")).toBeInTheDocument();
  });

  it("상품 상세 설명을 화면에 표시한다", async () => {
    // Given: 상세 설명을 포함한 상품이 조회된다.
    vi.mocked(getProductById).mockResolvedValue(sampleProduct);

    // When: 상품 상세 페이지를 렌더링한다.
    render(await ProductDetailPage({ params: Promise.resolve({ id: "1" }) }));

    // Then: 상세 설명 문구가 화면에 표시된다.
    expect(
      screen.getByText(sampleProduct.description),
    ).toBeInTheDocument();
  });

  it("상품 이미지에 상품명을 대체 텍스트로 지정한다", async () => {
    // Given: 상품 이미지 경로와 이름을 가진 상품이 조회된다.
    vi.mocked(getProductById).mockResolvedValue(sampleProduct);

    // When: 상품 상세 페이지를 렌더링한다.
    render(await ProductDetailPage({ params: Promise.resolve({ id: "1" }) }));

    // Then: 상품명 alt를 가진 이미지가 표시된다.
    expect(
      screen.getByRole("img", { name: "미니멀 화이트 머그컵" }),
    ).toBeInTheDocument();
  });

  it("목록으로 돌아가기 링크가 /products를 가리킨다", async () => {
    // Given: 상품 상세 페이지를 렌더링할 상품을 준비한다.
    vi.mocked(getProductById).mockResolvedValue(sampleProduct);
    render(await ProductDetailPage({ params: Promise.resolve({ id: "1" }) }));

    // When: 목록으로 돌아가기 링크를 조회한다.
    const backLink = screen.getByRole("link", { name: "목록으로 돌아가기" });

    // Then: /products 경로로 연결된다.
    expect(backLink).toHaveAttribute("href", "/products");
  });

  it("데스크톱 2단과 모바일 세로 스택 반응형 레이아웃 클래스를 적용한다", async () => {
    // Given: 상품 상세 페이지를 렌더링할 상품을 준비한다.
    vi.mocked(getProductById).mockResolvedValue(sampleProduct);
    render(await ProductDetailPage({ params: Promise.resolve({ id: "1" }) }));

    // When: 상세 article 요소를 조회한다.
    const article = screen.getByRole("article");

    // Then: 모바일 1열 및 데스크톱 2단 그리드 클래스가 적용되어 있다.
    expect(article).toHaveClass("grid-cols-1", "lg:grid-cols-2");
  });

  it("존재하지 않는 상품 id 조회 시 notFound를 호출한다", async () => {
    // Given: 요청한 id의 상품이 데이터베이스에 없다.
    vi.mocked(getProductById).mockResolvedValue(null);

    // When & Then: 존재하지 않는 id로 페이지를 호출하면 notFound가 실행된다.
    await expect(
      ProductDetailPage({ params: Promise.resolve({ id: "999" }) }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("generateMetadata가 상품명을 포함한 페이지 제목을 반환한다", async () => {
    // Given: id가 1인 상품이 데이터베이스에 존재한다.
    vi.mocked(getProductById).mockResolvedValue(sampleProduct);

    // When: 동적 메타데이터를 생성한다.
    const metadata = await generateMetadata({
      params: Promise.resolve({ id: "1" }),
    });

    // Then: 상품명과 사이트 이름이 결합된 제목을 반환한다.
    expect(metadata.title).toBe("미니멀 화이트 머그컵 | 패캠 스토어");
  });
});
