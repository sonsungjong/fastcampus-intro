import { describe, expect, it, vi } from "vitest";

const { redirectMock } = vi.hoisted(() => ({
  redirectMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

import HomePage from "@/app/page";

describe("홈 페이지", () => {
  it("접속 시 상품 목록 경로(/products)로 리다이렉트한다", () => {
    // Given: next/navigation의 redirect 함수가 목 처리되어 있다.

    // When: 홈 페이지 컴포넌트를 호출한다.
    HomePage();

    // Then: /products 경로로 redirect가 호출된다.
    expect(redirectMock).toHaveBeenCalledWith("/products");
  });
});
