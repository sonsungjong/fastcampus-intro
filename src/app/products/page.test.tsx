import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Product } from "@/lib/prisma";

vi.mock("@/lib/products", () => ({
  getProducts: vi.fn(),
}));

import ProductsPage from "@/app/products/page";
import { getProducts } from "@/lib/products";

const sixProducts: Product[] = [
  {
    id: "1",
    name: "미니멀 화이트 머그컵",
    price: 12000,
    imageUrl: "/images/product-01.png",
    description: "설명 1",
  },
  {
    id: "2",
    name: "원목 도마 세트",
    price: 29000,
    imageUrl: "/images/product-02.png",
    description: "설명 2",
  },
  {
    id: "3",
    name: "코튼 캔버스 에코백",
    price: 18000,
    imageUrl: "/images/product-03.png",
    description: "설명 3",
  },
  {
    id: "4",
    name: "아로마 소이 캔들",
    price: 22000,
    imageUrl: "/images/product-04.png",
    description: "설명 4",
  },
  {
    id: "5",
    name: "스테인리스 텀블러 500ml",
    price: 25000,
    imageUrl: "/images/product-05.png",
    description: "설명 5",
  },
  {
    id: "6",
    name: "리넨 룸슬리퍼",
    price: 15000,
    imageUrl: "/images/product-06.png",
    description: "설명 6",
  },
];

describe("상품 목록 페이지", () => {
  it("페이지 제목으로 상품 목록을 표시한다", async () => {
    // Given: 상품 6종이 조회되도록 설정한다.
    vi.mocked(getProducts).mockResolvedValue(sixProducts);

    // When: 상품 목록 서버 컴포넌트를 렌더링한다.
    render(await ProductsPage());

    // Then: 레벨 1 제목으로 상품 목록이 표시된다.
    expect(
      screen.getByRole("heading", { level: 1, name: "상품 목록" }),
    ).toBeInTheDocument();
  });

  it("조회된 6개 상품을 모두 카드 항목으로 렌더링한다", async () => {
    // Given: 상품 6종이 데이터베이스에서 반환된다.
    vi.mocked(getProducts).mockResolvedValue(sixProducts);

    // When: 상품 목록 페이지를 렌더링한다.
    render(await ProductsPage());

    // Then: 리스트 항목 6개가 렌더링된다.
    expect(screen.getAllByRole("listitem")).toHaveLength(6);
  });

  it("모바일 1열·태블릿 2열·데스크톱 3열 반응형 그리드 클래스를 적용한다", async () => {
    // Given: 상품 6종이 조회되도록 설정한다.
    vi.mocked(getProducts).mockResolvedValue(sixProducts);

    // When: 상품 목록 페이지를 렌더링하고 리스트 요소를 조회한다.
    render(await ProductsPage());
    const list = screen.getByRole("list");

    // Then: 반응형 그리드 클래스가 적용되어 있다.
    expect(list).toHaveClass("grid-cols-1", "sm:grid-cols-2", "lg:grid-cols-3");
  });

  it("상품이 없을 때 한글 안내 문구를 표시한다", async () => {
    // Given: 데이터베이스에 등록된 상품이 없다.
    vi.mocked(getProducts).mockResolvedValue([]);

    // When: 상품 목록 페이지를 렌더링한다.
    render(await ProductsPage());

    // Then: 빈 상태 안내 문구가 표시된다.
    expect(screen.getByText("등록된 상품이 없습니다.")).toBeInTheDocument();
  });
});
