import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

type FeaturedBadgeProps = {
  className?: string;
};

export default function FeaturedBadge({ className }: FeaturedBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-brand-green px-2.5 py-1 text-xs font-semibold leading-none text-white shadow-sm",
        className
      )}
    >
      <Star size={12} className="shrink-0 fill-current" aria-hidden="true" />
      Featured
    </span>
  );
}
