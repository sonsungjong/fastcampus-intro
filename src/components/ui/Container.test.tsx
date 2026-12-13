import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Container } from "@/components/ui";

describe("Container 컴포넌트", () => {
  it("자식 요소를 컨테이너 내부에 렌더링한다", () => {
    // Given: 컨테이너 안에 배치할 콘텐츠를 준비한다.
    render(
      <Container>
        <p>안내 문구</p>
      </Container>,
    );

    // When: 내부 텍스트를 조회한다.
    const content = screen.getByText("안내 문구");

    // Then: 문서에 표시된다.
    expect(content).toBeInTheDocument();
  });

  it("디자인 시스템 컨테이너 클래스를 적용한다", () => {
    // Given: 접근 가능한 section 랜드마크로 컨테이너를 렌더링한다.
    render(
      <Container as="section" aria-label="본문 영역">
        <p>영역 내용</p>
      </Container>,
    );

    // When: region 역할로 요소를 조회한다.
    const region = screen.getByRole("region", { name: "본문 영역" });

    // Then: fcstore-container 클래스가 적용된다.
    expect(region).toHaveClass("fcstore-container");
  });

  it("as 속성으로 지정한 시멘틱 HTML 태그를 사용한다", () => {
    // Given: as="section"으로 지정한 컨테이너를 렌더링한다.
    render(
      <Container as="section" aria-label="섹션 영역">
        <p>섹션 내용</p>
      </Container>,
    );

    // When: region 역할로 요소를 조회한다.
    const region = screen.getByRole("region", { name: "섹션 영역" });

    // Then: SECTION 요소로 렌더링된다.
    expect(region.tagName).toBe("SECTION");
  });
});
