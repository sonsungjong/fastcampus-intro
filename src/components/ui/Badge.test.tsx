import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "@/components/ui";

describe("Badge 컴포넌트", () => {
  it("전달한 텍스트를 화면에 표시한다", () => {
    // Given: 배지에 표시할 문구를 준비한다.
    render(<Badge>신규</Badge>);

    // When: 배지 텍스트를 조회한다.
    const badge = screen.getByText("신규");

    // Then: 문서에 표시된다.
    expect(badge).toBeInTheDocument();
  });

  it("기본 변형으로 gray 속성을 설정한다", () => {
    // Given: variant를 생략한 배지를 렌더링한다.
    render(<Badge>기본</Badge>);

    // When: 배지 요소를 조회한다.
    const badge = screen.getByText("기본");

    // Then: data-variant가 gray로 지정된다.
    expect(badge).toHaveAttribute("data-variant", "gray");
  });

  it("point 변형을 전달하면 data-variant가 point로 설정된다", () => {
    // Given: point 변형 배지를 렌더링한다.
    render(<Badge variant="point">혜택</Badge>);

    // When: 배지 요소를 조회한다.
    const badge = screen.getByText("혜택");

    // Then: data-variant가 point로 지정된다.
    expect(badge).toHaveAttribute("data-variant", "point");
  });
});
