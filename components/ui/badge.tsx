import type * as React from "react";
import { cn } from "@/lib/cn";

type BadgeVariant = "neutral" | "primary" | "warning" | "success" | "danger";

const variants: Record<BadgeVariant, string> = {
  neutral: "bg-surface-muted text-muted",
  primary: "bg-primary-soft text-primary-strong",
  warning: "bg-warning-soft text-warning",
  success: "bg-success-soft text-success",
  danger: "bg-danger-soft text-danger",
};

export function Badge({
  variant = "neutral",
  className,
  ...props
}: React.ComponentProps<"span"> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
