import Link from "next/link";
import type {
  ButtonHTMLAttributes,
  ComponentPropsWithoutRef,
} from "react";

/** 버튼 시각적 변형 */
export type ButtonVariant = "primary" | "secondary" | "text";

/** 버튼 크기 규격 */
export type ButtonSize = "medium" | "large";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export interface ButtonLinkProps
  extends Omit<ComponentPropsWithoutRef<typeof Link>, "className"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

function buildButtonClassName(className?: string): string {
  return className ? `fcstore-button ${className}` : "fcstore-button";
}

/**
 * 디자인 토큰(--fcstore-button--*) 기반 기본 버튼 컴포넌트.
 */
export function Button({
  variant = "primary",
  size = "medium",
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buildButtonClassName(className)}
      data-variant={variant}
      data-size={size}
      {...props}
    >
      {children}
    </button>
  );
}

/**
 * 버튼과 동일한 디자인 토큰 스타일을 적용한 Next.js 링크 컴포넌트.
 */
export function ButtonLink({
  variant = "primary",
  size = "medium",
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={buildButtonClassName(className)}
      data-variant={variant}
      data-size={size}
      {...props}
    >
      {children}
    </Link>
  );
}
