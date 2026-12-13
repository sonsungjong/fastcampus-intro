import { prisma, type Product } from "../src/lib/prisma";

// PRD(docs/prd/README.md) 샘플 데이터 6종
const products: Product[] = [
  {
    id: "1",
    name: "미니멀 화이트 머그컵",
    price: 12000,
    imageUrl: "/images/product-01.png",
    description:
      "군더더기 없는 깔끔한 디자인의 300ml 세라믹 머그컵입니다. 따뜻한 커피나 차를 즐기기에 알맞은 크기로 매일 손이 갑니다. 전자레인지와 식기세척기 사용이 가능해 관리가 간편합니다.",
  },
  {
    id: "2",
    name: "원목 도마 세트",
    price: 29000,
    imageUrl: "/images/product-02.png",
    description:
      "아카시아 원목으로 만든 대·소 2종 도마 세트입니다. 자연스러운 나뭇결과 따뜻한 색감이 주방 분위기를 한층 살려줍니다. 식재료 손질부터 브런치 플레이팅까지 다양하게 활용할 수 있습니다.",
  },
  {
    id: "3",
    name: "코튼 캔버스 에코백",
    price: 18000,
    imageUrl: "/images/product-03.png",
    description:
      "두툼한 12온스 코튼 캔버스 원단으로 제작한 데일리 에코백입니다. 넉넉한 수납공간과 탄탄한 형태감으로 책이나 노트북도 안정감 있게 담깁니다. 내부에 안주머니 1개가 있어 작은 소지품을 깔끔하게 정리할 수 있습니다.",
  },
  {
    id: "4",
    name: "아로마 소이 캔들",
    price: 22000,
    imageUrl: "/images/product-04.png",
    description:
      "100% 천연 소이왁스로 정성껏 만든 향초입니다. 은은하고 차분한 우디 향이 공간에 부드럽게 퍼져 편안한 휴식을 돕습니다. 약 40시간 동안 안정적으로 연소되어 오랫동안 즐길 수 있습니다.",
  },
  {
    id: "5",
    name: "스테인리스 텀블러 500ml",
    price: 25000,
    imageUrl: "/images/product-05.png",
    description:
      "이중 진공 단열 구조를 적용한 500ml 스테인리스 텀블러입니다. 최대 6시간 보온과 12시간 보냉이 가능해 계절에 상관없이 유용합니다. 누수 방지 뚜껑을 갖춰 가방에 넣고 이동할 때도 안심할 수 있습니다.",
  },
  {
    id: "6",
    name: "리넨 룸슬리퍼",
    price: 15000,
    imageUrl: "/images/product-06.png",
    description:
      "통기성이 뛰어난 천연 리넨 소재로 만든 실내 슬리퍼입니다. 맨발로 신어도 산뜻하고 부드러운 착화감을 제공합니다. 논슬립 밑창을 적용해 실내 바닥에서도 미끄러짐 없이 편안하게 걸을 수 있습니다.",
  },
];

async function main() {
  for (const product of products) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: {
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        description: product.description,
      },
      create: product,
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    const message = error instanceof Error ? error.stack ?? error.message : String(error);
    process.stderr.write(`${message}\n`);
    await prisma.$disconnect();
    process.exit(1);
  });
