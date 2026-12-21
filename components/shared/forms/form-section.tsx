import type { ReactNode, ElementType } from "react";

interface FormSectionProps {
  icon: ElementType;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export default function FormSection({
  icon: Icon,
  title,
  description,
  children,
  className = "",
}: FormSectionProps) {
  return (
    <section className={`rounded-xl border border-border bg-card ${className}`}>
      <div className="flex items-center gap-3 border-b border-border px-5 py-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon size={20} />
        </div>

        <div>
          <h2 className="font-semibold text-foreground">
            {title}
          </h2>

          {description && (
            <p className="text-sm text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-5 p-5">
        {children}
      </div>
    </section>
  );
}
