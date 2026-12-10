import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { headerCta } from "@/content/business";
import { cn } from "@/lib/cn";
import styles from "./CtaButton.module.css";

/**
 * The gradient call-to-action ("Start a Project"). It is the only element on the
 * site with a gradient and a glow, so use it sparingly.
 * `default`: 48px high, as wide as its text. `full`: 52px high, full width.
 */
export function CtaButton({
  variant = "default",
  href = headerCta.href,
  children = headerCta.label,
  className,
  onClick,
}: {
  variant?: "default" | "full";
  href?: string;
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link href={href} onClick={onClick} data-cta={variant} className={cn(styles.button, variant === "full" && styles.full, className)}>
      {children}
      <ArrowRight aria-hidden="true" size={18} strokeWidth={2.25} className={styles.arrow} />
    </Link>
  );
}
