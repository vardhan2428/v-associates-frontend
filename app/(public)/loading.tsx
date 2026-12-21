import Container from "@/components/shared/container";

export default function PublicLoading() {
  return (
    <section className="py-16">
      <Container>
        <div className="space-y-6 animate-pulse">
          <div className="h-10 w-1/3 rounded-lg bg-surface" />
          <div className="h-5 w-1/2 rounded-lg bg-surface" />
          <div className="grid gap-6 pt-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-72 rounded-2xl border border-border bg-surface"
              />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
