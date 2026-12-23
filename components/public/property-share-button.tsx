"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { Check, Copy, Share2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface PropertyShareButtonProps {
  id: string;
  title: string;
  price?: string;
  location?: string;
  image?: string;
  variant?: "icon" | "button";
  className?: string;
}

export function PropertyShareButton({
  id,
  title,
  price,
  location,
  image,
  variant = "button",
  className = "",
}: PropertyShareButtonProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  function getShareUrl(): string {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/properties/${id}`;
    }
    const base = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
    return `${base}/properties/${id}`;
  }

  function getShareText(): string {
    const parts = [title];
    if (price) parts.push(price);
    if (location) parts.push(location);
    return `${parts.join(" · ")} — V Associates`;
  }

  async function handleCopyLink() {
    const url = getShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const input = document.createElement("input");
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  }

  async function handleNativeShare() {
    const url = getShareUrl();
    const text = getShareText();
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (err) {
        // User cancelled share sheet — stay quiet and don't force modal.
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }
    setOpen(true);
  }

  const shareUrl = open ? getShareUrl() : "";
  const shareText = open ? getShareText() : "";
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareText);

  const platforms = [
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`,
      bg: "bg-[#169c46] hover:bg-[#12823a] text-white",
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      bg: "bg-[#1877F2] hover:bg-[#1465ce] text-white",
    },
    {
      label: "X (Twitter)",
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      bg: "bg-[#14171A] hover:bg-[#2a2f35] text-white",
    },
    {
      label: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      bg: "bg-[#0A66C2] hover:bg-[#0854a0] text-white",
    },
    {
      label: "Telegram",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      bg: "bg-[#229ED9] hover:bg-[#1b86ba] text-white",
    },
  ];

  return (
    <>
      {variant === "icon" ? (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen(true);
          }}
          aria-label={`Share ${title}`}
          title="Share property"
          className={`flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-primary shadow-sm backdrop-blur-sm transition hover:bg-surface hover:text-brand-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${className}`}
        >
          <Share2 size={16} />
        </button>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={() => setOpen(true)}
          className={`w-full ${className}`}
        >
          <Share2 size={16} />
          Share Property
        </Button>
      )}

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-100 flex items-center justify-center p-4"
            role="presentation"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-primary-deep/45 backdrop-blur-[2px]"
              onClick={() => setOpen(false)}
            />

            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close share dialog"
                className="absolute right-4 top-4 rounded-lg p-1.5 text-muted transition hover:bg-surface-muted hover:text-foreground"
              >
                <X size={18} />
              </button>

              <h2
                id={titleId}
                className="font-display text-lg font-semibold text-primary"
              >
                Share this property
              </h2>
              <p className="mt-1 text-xs text-muted">
                Social previews automatically include the property image, title,
                and link.
              </p>

              {/* Preview card */}
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-border bg-background p-3">
                {image && (
                  <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                    <Image
                      src={image}
                      alt={title}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-semibold text-primary">
                    {title}
                  </p>
                  {location && (
                    <p className="line-clamp-1 text-xs text-muted">
                      {location}
                    </p>
                  )}
                  {price && (
                    <p className="mt-0.5 text-xs font-semibold tabular-nums text-brand-green">
                      {price}
                    </p>
                  )}
                </div>
              </div>

              {/* Platform links */}
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                {platforms.map((platform) => (
                  <a
                    key={platform.label}
                    href={platform.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex h-10 items-center justify-center rounded-lg px-3 text-sm font-semibold shadow-sm transition ${platform.bg}`}
                  >
                    {platform.label}
                  </a>
                ))}

                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-sm font-semibold text-primary transition hover:bg-surface-muted"
                >
                  <Share2 size={15} />
                  More options
                </button>
              </div>

              {/* Copy link */}
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-background p-1.5 pl-3">
                <span className="min-w-0 flex-1 truncate text-xs text-muted">
                  {shareUrl}
                </span>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover"
                >
                  {copied ? (
                    <>
                      <Check size={14} />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      Copy Link
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

export default PropertyShareButton;
