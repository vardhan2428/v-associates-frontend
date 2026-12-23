
"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import PropertyEnquiryForm from "@/components/public/property-enquiry-form";

type PropertyEnquiryModalProps = {
  propertyId: string;
  propertyTitle: string;
};

export default function PropertyEnquiryModal({
  propertyId,
  propertyTitle,
}: PropertyEnquiryModalProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <>
      <Button
        type="button"
        size="lg"
        variant="gold"
        className="w-full"
        onClick={() => setIsOpen(true)}
      >
        Enquire About This Property
      </Button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-primary/65 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="enquiry-modal-title"
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-surface p-3 shadow-2xl sm:p-5"
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close enquiry form"
              className="absolute right-5 top-5 z-10 rounded-full p-2 text-muted transition hover:bg-background hover:text-primary"
            >
              <X size={20} />
            </button>

            <div className="px-3 pt-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-green">
                Property Enquiry
              </p>
              <h2
                id="enquiry-modal-title"
                className="mt-2 max-w-[85%] font-display text-xl font-bold text-primary"
              >
                Interested in this property?
              </h2>
              <p className="mt-1 text-sm text-muted">
                {propertyTitle}
              </p>
            </div>

            <div className="mt-4">
              <PropertyEnquiryForm
                propertyId={propertyId}
                propertyTitle={propertyTitle}
                onSuccess={() => setIsOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
