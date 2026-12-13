import type { HTMLAttributes } from "react";

/** 컨테이너로 사용할 수 있는 시멘틱 HTML 요소 */
export type ContainerElement = "div" | "section" | "header" | "footer" | "main";

export interface ContainerProps extends HTMLAttributes<HTMLElement> {
  as?: ContainerElement;
}

/**
 * KRDS 레이아웃 예외 규칙에 따라 시멘틱 토큰만 직접 소비하는 중앙 정렬 컨테이너.
 */
export function Container({
  as = "div",
  className,
  children,
  ...props
}: ContainerProps) {
  const Element = as;
  const classes = className
    ? `fcstore-container ${className}`
    : "fcstore-container";

  return (
    <Element className={classes} {...props}>
      {children}
    </Element>
  );
}
