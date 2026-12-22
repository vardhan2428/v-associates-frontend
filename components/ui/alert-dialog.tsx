"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Info, Loader2, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type AlertDialogVariant = "danger" | "warning" | "default";

export interface AlertDialogProps {
  open: boolean;
  title: string;
  description: ReactNode;
  variant?: AlertDialogVariant;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}

const VARIANT_STYLES: Record<
  AlertDialogVariant,
  {
    iconBg: string;
    iconColor: string;
    confirmVariant: "destructive" | "gold" | "default";
    Icon: typeof AlertTriangle;
  }
> = {
  danger: {
    iconBg: "bg-destructive-soft",
    iconColor: "text-destructive",
    confirmVariant: "destructive",
    Icon: Trash2,
  },
  warning: {
    iconBg: "bg-warning-soft",
    iconColor: "text-warning",
    confirmVariant: "gold",
    Icon: AlertTriangle,
  },
  default: {
    iconBg: "bg-brand-green/10",
    iconColor: "text-brand-green",
    confirmVariant: "default",
    Icon: Info,
  },
};

export function AlertDialog({
  open,
  title,
  description,
  variant = "danger",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  loading = false,
  onConfirm,
  onClose,
}: AlertDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;

    document.body.style.overflow = "hidden";
    cancelButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !loading) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [open, loading, onClose]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  const { iconBg, iconColor, confirmVariant, Icon } = VARIANT_STYLES[variant];

  return createPortal(
    <div
      className="fixed inset-0 z-100 flex items-center justify-center p-4"
      role="presentation"
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-primary-deep/45 backdrop-blur-[2px]"
        onClick={() => {
          if (!loading) onClose();
        }}
      />

      {/* Dialog panel */}
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          aria-label="Close alert"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-muted transition hover:bg-surface-muted hover:text-foreground disabled:opacity-50"
        >
          <X size={18} />
        </button>

        <div className="flex items-start gap-4">
          <div
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
              iconBg,
              iconColor
            )}
          >
            <Icon size={20} />
          </div>

          <div className="min-w-0 flex-1 pr-6">
            <h2
              id={titleId}
              className="font-display text-lg font-semibold text-primary"
            >
              {title}
            </h2>
            <div
              id={descriptionId}
              className="mt-1.5 text-sm leading-6 text-muted"
            >
              {description}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button
            ref={cancelButtonRef}
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={confirmVariant}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading && <Loader2 className="animate-spin" />}
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default AlertDialog;
