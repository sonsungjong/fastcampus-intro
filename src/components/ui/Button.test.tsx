import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button, ButtonLink } from "@/components/ui";

describe("Button 컴포넌트", () => {
  it("버튼 역할과 레이블로 렌더링된다", () => {
    // Given: 기본 버튼을 렌더링할 텍스트를 준비한다.
    const label = "확인";

    // When: 버튼을 화면에 렌더링한다.
    render(<Button>{label}</Button>);

    // Then: button 역할과 이름으로 찾을 수 있다.
    expect(screen.getByRole("button", { name: "확인" })).toBeInTheDocument();
  });

  it("기본 변형으로 primary 속성을 설정한다", () => {
    // Given: variant를 생략한 버튼을 준비한다.
    render(<Button>저장</Button>);

    // When: 렌더링된 버튼 요소를 조회한다.
    const button = screen.getByRole("button", { name: "저장" });

    // Then: data-variant가 primary로 지정된다.
    expect(button).toHaveAttribute("data-variant", "primary");
  });

  it("기본 크기로 medium 속성을 설정한다", () => {
    // Given: size를 생략한 버튼을 준비한다.
    render(<Button>이동</Button>);

    // When: 렌더링된 버튼 요소를 조회한다.
    const button = screen.getByRole("button", { name: "이동" });

    // Then: data-size가 medium으로 지정된다.
    expect(button).toHaveAttribute("data-size", "medium");
  });

  it("클릭 시 onClick 핸들러를 호출한다", () => {
    // Given: 클릭 콜백 스파이를 연결한 버튼을 렌더링한다.
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>실행</Button>);

    // When: 사용자가 버튼을 클릭한다.
    fireEvent.click(screen.getByRole("button", { name: "실행" }));

    // Then: 콜백이 1회 호출된다.
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("disabled 속성이 전달되면 비활성화 상태가 된다", () => {
    // Given: 비활성화된 버튼을 렌더링한다.
    render(<Button disabled>비활성</Button>);

    // When: 렌더링된 버튼 요소를 조회한다.
    const button = screen.getByRole("button", { name: "비활성" });

    // Then: 비활성화 상태다.
    expect(button).toBeDisabled();
  });
});

describe("ButtonLink 컴포넌트", () => {
  it("지정한 경로로 이동하는 링크 역할로 렌더링된다", () => {
    // Given: 이동 경로와 텍스트를 가진 ButtonLink를 준비한다.
    render(
      <ButtonLink href="/example" variant="secondary">
        돌아가기
      </ButtonLink>,
    );

    // When: 링크 요소를 조회한다.
    const link = screen.getByRole("link", { name: "돌아가기" });

    // Then: href 속성이 지정한 경로와 일치한다.
    expect(link).toHaveAttribute("href", "/example");
  });
});
