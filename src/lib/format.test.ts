import { describe, expect, it } from "vitest";
import { formatPrice } from "@/lib/format";

describe("formatPrice", () => {
  it("12000원을 콤마가 포함된 한글 원화 형식으로 변환한다", () => {
    // Given: 천 단위 콤마가 필요한 상품 가격을 준비한다.
    const price = 12000;

    // When: 가격 포맷 함수를 호출한다.
    const formatted = formatPrice(price);

    // Then: 12,000원 형식을 반환한다.
    expect(formatted).toBe("12,000원");
  });

  it("0원을 0원으로 변환한다", () => {
    // Given: 0원 가격을 준비한다.
    const price = 0;

    // When: 가격 포맷 함수를 호출한다.
    const formatted = formatPrice(price);

    // Then: 0원 문자열을 반환한다.
    expect(formatted).toBe("0원");
  });

  it("1000000원을 백만 단위 콤마가 포함된 원화 형식으로 변환한다", () => {
    // Given: 백만 단위 상품 가격을 준비한다.
    const price = 1000000;

    // When: 가격 포맷 함수를 호출한다.
    const formatted = formatPrice(price);

    // Then: 1,000,000원 형식을 반환한다.
    expect(formatted).toBe("1,000,000원");
  });
});
