
import { cn } from "@/lib/utils";

type BadgeVariant =
  | "sale"
  | "rent"
  | "new"
  | "residential"
  | "commercial"
  | "plot"
  | "agricultural"
  | "default";

type PropertyBadgeProps = {
  label: string;
  variant?: BadgeVariant;
  className?: string;
};

const variantStyles: Record<BadgeVariant, string> = {
  sale: "bg-success-soft text-success",
  rent: "bg-info-soft text-info",
  new: "bg-warning-soft text-warning",
  residential: "bg-primary/10 text-primary",
  commercial: "bg-info-soft text-info",
  plot: "bg-warning-soft text-warning",
  agricultural: "bg-success-soft text-success",
  default: "bg-surface-muted text-muted",
};

export default function PropertyBadge({
  label,
  variant = "default",
  className,
}: PropertyBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-3 py-1 text-xs font-semibold",
        variantStyles[variant],
        className
      )}
    >
      {label}
    </span>
  );
}
