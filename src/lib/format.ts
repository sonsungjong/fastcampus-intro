/** 원 단위 정수 가격을 콤마가 포함된 한글 원화 문자열(예: 12,000원)로 포맷한다. */
export function formatPrice(price: number): string {
  return `${price.toLocaleString("ko-KR")}원`;
}
