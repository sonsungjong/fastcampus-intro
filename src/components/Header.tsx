import Link from "next/link";
import { Container } from "@/components/ui";

/**
 * 모든 페이지 상단에 노출되는 공통 헤더.
 * KRDS 레이아웃 예외 규칙에 따라 시멘틱 토큰과 Container만 직접 사용한다.
 */
export function Header() {
  return (
    <header className="fcstore-header">
      <Container className="fcstore-header__inner">
        <Link href="/products" className="fcstore-header__brand">
          패캠 스토어
        </Link>
      </Container>
    </header>
  );
}
