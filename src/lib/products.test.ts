// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import type { Product } from "@/lib/prisma";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    product: {
      findMany: vi.fn(),
    },
  },
}));

import { prisma } from "@/lib/prisma";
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

describe("getProducts", () => {
  it("데이터베이스에서 조회한 상품 목록을 그대로 반환한다", async () => {
    // Given: 데이터베이스에 상품 2개가 저장되어 있다.
    vi.mocked(prisma.product.findMany).mockResolvedValue(sampleProducts);

    // When: 상품 목록을 조회한다.
    const result = await getProducts();

    // Then: 저장된 상품 목록이 반환된다.
    expect(result).toEqual(sampleProducts);
  });

  it("상품을 id 오름차순으로 정렬해 조회한다", async () => {
    // Given: 데이터베이스가 빈 목록을 반환하도록 준비한다.
    vi.mocked(prisma.product.findMany).mockResolvedValue([]);

    // When: 상품 목록을 조회한다.
    await getProducts();

    // Then: id 오름차순 정렬 옵션으로 findMany가 호출된다.
    expect(prisma.product.findMany).toHaveBeenCalledWith({
      orderBy: { id: "asc" },
    });
  });

  it("등록된 상품이 없으면 빈 배열을 반환한다", async () => {
    // Given: 데이터베이스에 저장된 상품이 없다.
    vi.mocked(prisma.product.findMany).mockResolvedValue([]);

    // When: 상품 목록을 조회한다.
    const result = await getProducts();

    // Then: 빈 배열이 반환된다.
    expect(result).toEqual([]);
  });
});
