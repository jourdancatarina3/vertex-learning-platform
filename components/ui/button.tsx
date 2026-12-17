import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "text";
export type ButtonSize = "md" | "lg" | "cta" | "xl";

/*
 * Spec: height 44px (default), padding 0 16px (lg) / 0 12px (md), radius 12px,
 * Inter Medium 14–16px. Hover styles use the `hovered:` variant (globals.css)
 * so the design-system page can force the Hover state with `data-hover`.
 * Disabled styles key off `data-disabled`, set for buttons and links alike.
 */
const base =
  "inline-flex shrink-0 items-center justify-center rounded-md font-medium whitespace-nowrap transition-colors duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 data-disabled:cursor-not-allowed";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-primary-500 text-white hovered:bg-primary-600 data-disabled:bg-primary-100 data-disabled:text-primary-300",
  secondary:
    "border border-primary-400 bg-white text-primary-500 hovered:border-primary-500 hovered:text-primary-600 data-disabled:border-primary-200 data-disabled:text-primary-300",
  tertiary:
    "border border-neutral-200 bg-white text-neutral-900 hovered:border-neutral-300 hovered:bg-neutral-50 data-disabled:border-neutral-100 data-disabled:text-neutral-500/60",
  text: "text-primary-500 hovered:text-primary-600 data-disabled:text-primary-300",
};

const sizeClasses: Record<ButtonSize, { box: string; padding: string }> = {
  md: { box: "h-10 gap-2 text-body", padding: "px-3" },
  lg: { box: "h-11 gap-2 text-body-lg", padding: "px-4" },
  /** Course page calls to action (53px tall). */
  cta: { box: "h-13 gap-3 text-[15px] leading-6", padding: "px-5.5" },
  /** Hero call to action. */
  xl: { box: "h-15 gap-3 text-[18px] leading-6", padding: "px-6" },
};

export function buttonClassName({
  variant = "primary",
  size = "lg",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}) {
  const s = sizeClasses[size];
  return cn(base, s.box, variant !== "text" && s.padding, variantClasses[variant], className);
}

type CommonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
};

type ButtonAsButton = CommonProps &
  Omit<ComponentProps<"button">, keyof CommonProps> & { href?: undefined };

type ButtonAsLink = CommonProps &
  Omit<ComponentProps<typeof Link>, keyof CommonProps | "href"> & { href: string };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export function Button(props: ButtonProps) {
  const {
    variant,
    size,
    leadingIcon,
    trailingIcon,
    disabled,
    className,
    children,
    ...rest
  } = props;
  const classes = buttonClassName({ variant, size, className });
  const content = (
    <>
      {leadingIcon}
      {children}
      {trailingIcon}
    </>
  );

  if (rest.href !== undefined) {
    const { href, ...linkProps } = rest as Omit<ButtonAsLink, keyof CommonProps>;
    if (disabled) {
      // A link can't be disabled; render an inert anchor without href instead.
      return (
        <a role="link" aria-disabled="true" data-disabled="" className={classes}>
          {content}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} {...linkProps}>
        {content}
      </Link>
    );
  }

  const buttonProps = rest as Omit<ButtonAsButton, keyof CommonProps>;
  return (
    <button
      type="button"
      disabled={disabled}
      data-disabled={disabled ? "" : undefined}
      className={classes}
      {...buttonProps}
    >
      {content}
    </button>
  );
}
