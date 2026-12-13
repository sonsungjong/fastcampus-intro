import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ProductNotFoundPage from "@/app/products/[id]/not-found";

describe("상품 상세 404 페이지", () => {
  it("상품을 찾을 수 없습니다 제목을 표시한다", () => {
    // Given: 상품 상세 404 페이지를 렌더링한다.
    render(<ProductNotFoundPage />);

    // When: 레벨 1 제목을 조회한다.
    const heading = screen.getByRole("heading", {
      level: 1,
      name: "상품을 찾을 수 없습니다",
    });

    // Then: 한글 안내 제목이 표시된다.
    expect(heading).toBeInTheDocument();
  });

  it("목록으로 돌아가기 링크가 /products를 가리킨다", () => {
    // Given: 상품 상세 404 페이지를 렌더링한다.
    render(<ProductNotFoundPage />);

    // When: 목록으로 돌아가기 링크를 조회한다.
    const backLink = screen.getByRole("link", { name: "목록으로 돌아가기" });

    // Then: /products 경로로 연결된다.
    expect(backLink).toHaveAttribute("href", "/products");
  });
});
