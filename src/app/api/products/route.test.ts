// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import type { Product } from "@/lib/prisma";

vi.mock("@/lib/products", () => ({
  getProducts: vi.fn(),
}));

import { GET } from "@/app/api/products/route";
import { getProducts } from "@/lib/products";

const sampleProducts: Product[] = [
  {
    id: "1",
    name: "미니멀 화이트 머그컵",
    price: 12000,
    imageUrl: "/images/product-01.png",
    description:
      "군더더기 없는 깔끔한 디자인의 300ml 세라믹 머그컵입니다. 전자레인지와 식기세척기 사용이 가능해 관리가 간편합니다.",
  },
  {
    id: "2",
    name: "원목 도마 세트",
    price: 29000,
    imageUrl: "/images/product-02.png",
    description:
      "아카시아 원목으로 만든 대·소 2종 도마 세트입니다. 자연스러운 나뭇결과 따뜻한 색감이 주방 분위기를 한층 살려줍니다.",
  },
];

describe("GET /api/products", () => {
  it("상품 목록 조회에 성공하면 200 상태 코드를 반환한다", async () => {
    // Given: 상품 목록 조회가 정상적으로 상품 배열을 반환한다.
    vi.mocked(getProducts).mockResolvedValue(sampleProducts);

    // When: GET /api/products 핸들러를 호출한다.
    const response = await GET();

    // Then: HTTP 상태 코드 200을 반환한다.
    expect(response.status).toBe(200);
  });

  it("응답 본문에 상품 배열을 products 필드로 반환한다", async () => {
    // Given: 상품 목록 조회가 상품 2개를 반환한다.
    vi.mocked(getProducts).mockResolvedValue(sampleProducts);

    // When: GET /api/products 응답 본문을 JSON으로 파싱한다.
    const response = await GET();
    const body = await response.json();

    // Then: 프론트엔드 렌더링에 필요한 필드가 담긴 products 배열을 반환한다.
    expect(body).toEqual({ products: sampleProducts });
  });

  it("응답 헤더에 JSON 콘텐츠 타입을 설정한다", async () => {
    // Given: 상품 목록 조회가 정상 동작한다.
    vi.mocked(getProducts).mockResolvedValue(sampleProducts);

    // When: GET /api/products 핸들러를 호출한다.
    const response = await GET();

    // Then: Content-Type 헤더에 application/json이 포함된다.
    expect(response.headers.get("content-type")).toContain("application/json");
  });

  it("상품이 없으면 빈 products 배열을 반환한다", async () => {
    // Given: 데이터베이스에 상품이 없다.
    vi.mocked(getProducts).mockResolvedValue([]);

    // When: GET /api/products 응답 본문을 JSON으로 파싱한다.
    const response = await GET();
    const body = await response.json();

    // Then: 빈 products 배열을 반환한다.
    expect(body).toEqual({ products: [] });
  });

  it("상품 조회 중 오류가 발생하면 500 상태 코드를 반환한다", async () => {
    // Given: 데이터베이스 조회가 실패하도록 설정한다.
    vi.mocked(getProducts).mockRejectedValue(new Error("DB 조회 실패"));

    // When: GET /api/products 핸들러를 호출한다.
    const response = await GET();

    // Then: HTTP 상태 코드 500을 반환한다.
    expect(response.status).toBe(500);
  });

  it("상품 조회 중 오류가 발생하면 한글 에러 메시지를 반환한다", async () => {
    // Given: 데이터베이스 조회가 실패하도록 설정한다.
    vi.mocked(getProducts).mockRejectedValue(new Error("DB 조회 실패"));

    // When: GET /api/products 오류 응답 본문을 JSON으로 파싱한다.
    const response = await GET();
    const body = await response.json();

    // Then: 한글 에러 메시지를 포함한 error 필드를 반환한다.
    expect(body).toEqual({
      error: "상품 목록을 불러오는 중 오류가 발생했습니다.",
    });
  });
});
