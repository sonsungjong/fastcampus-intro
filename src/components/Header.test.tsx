import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Header } from "@/components/Header";

describe("Header 컴포넌트", () => {
  it("문서 상단 배너 영역으로 렌더링된다", () => {
    // Given: 공통 헤더 컴포넌트를 준비한다.
    render(<Header />);

    // When: banner 역할의 요소를 조회한다.
    const banner = screen.getByRole("banner");

    // Then: 문서에 표시된다.
    expect(banner).toBeInTheDocument();
  });

  it("사이트명 패캠 스토어 링크가 상품 목록 경로를 가리킨다", () => {
    // Given: 공통 헤더를 렌더링한다.
    render(<Header />);

    // When: 배너 안의 사이트명 링크를 조회한다.
    const banner = screen.getByRole("banner");
    const brandLink = within(banner).getByRole("link", {
      name: "패캠 스토어",
    });

    // Then: 상품 목록 경로(/products)로 연결된다.
    expect(brandLink).toHaveAttribute("href", "/products");
  });
});
