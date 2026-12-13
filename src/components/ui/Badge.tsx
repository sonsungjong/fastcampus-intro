import type { HTMLAttributes } from "react";

/** 배지 시각적 변형 */
export type BadgeVariant = "primary" | "point" | "gray";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

/**
 * 디자인 토큰(--fcstore-badge--*) 기반 상태·프로모션 배지 컴포넌트.
 */
export function Badge({
  variant = "gray",
  className,
  children,
  ...props
}: BadgeProps) {
  const classes = className ? `fcstore-badge ${className}` : "fcstore-badge";

  return (
    <span className={classes} data-variant={variant} {...props}>
      {children}
    </span>
  );
}
