
type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
};

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
}: SectionHeadingProps) {
  const isDark = tone === "dark";

  return (
    <div
      className={`max-w-2xl ${
        align === "center" ? "mx-auto text-center" : "text-left"
      }`}
    >
      {eyebrow && (
        <div
          className={`mb-3 inline-flex items-center gap-2.5 ${
            align === "center" ? "justify-center" : "justify-start"
          }`}
        >
          {align === "center" && (
            <span className="h-px w-6 rounded-full bg-accent" aria-hidden="true" />
          )}
          <p
            className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${
              isDark ? "text-accent" : "text-brand-green"
            }`}
          >
            {eyebrow}
          </p>
          <span className="h-px w-6 rounded-full bg-accent" aria-hidden="true" />
        </div>
      )}

      <h2
        className={`font-serif text-3xl font-semibold leading-[1.16] tracking-[-0.01em] sm:text-[2.4rem] ${
          isDark ? "text-white" : "text-primary"
        }`}
      >
        {title}
      </h2>

      {description && (
        <p
          className={`mt-3.5 text-[15px] leading-7 sm:text-base ${
            isDark ? "text-white/85" : "text-muted"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
