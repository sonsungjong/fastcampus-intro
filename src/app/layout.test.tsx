import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import RootLayout, { metadata } from "@/app/layout";

describe("루트 레이아웃", () => {
  it("페이지 콘텐츠를 메인 영역에 표시한다", () => {
    // Given: 페이지에 표시할 콘텐츠를 준비한다.
    const content = <h1>상품 목록</h1>;

    // When: 문서 전체를 렌더링한다.
    render(<RootLayout>{content}</RootLayout>, { container: document });

    // Then: 메인 영역에서 페이지 제목을 찾을 수 있다.
    const main = screen.getByRole("main");
    expect(
      within(main).getByRole("heading", { level: 1, name: "상품 목록" }),
    ).toBeInTheDocument();
  });

  it("문서 언어를 한국어로 설정한다", () => {
    // Given: 페이지에 표시할 콘텐츠를 준비한다.
    const content = <p>패캠 스토어</p>;

    // When: 문서 전체를 렌더링한다.
    render(<RootLayout>{content}</RootLayout>, { container: document });

    // Then: 보조 기술이 문서 언어를 한국어로 인식할 수 있다.
    expect(document.documentElement).toHaveAttribute("lang", "ko");
  });

  it("사이트 이름을 기본 페이지 제목으로 사용한다", () => {
    // Given: PRD에 정의된 사이트 이름을 준비한다.
    const siteName = "패캠 스토어";

    // When: 기본 페이지 제목을 조회한다.
    const title = metadata.title;

    // Then: 사이트 이름과 일치한다.
    expect(title).toBe(siteName);
  });

  it("상단 헤더에 패캠 스토어 링크를 렌더링한다", () => {
    // Given: 페이지 콘텐츠를 준비한다.
    const content = <p>본문</p>;

    // When: 문서 전체를 렌더링하고 배너 영역의 링크를 조회한다.
    render(<RootLayout>{content}</RootLayout>, { container: document });
    const banner = screen.getByRole("banner");
    const brandLink = within(banner).getByRole("link", {
      name: "패캠 스토어",
    });

    // Then: 상품 목록 경로로 연결된 헤더 링크가 표시된다.
    expect(brandLink).toHaveAttribute("href", "/products");
  });
});
