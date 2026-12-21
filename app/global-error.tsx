"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-white px-6 text-center text-slate-900">
        <div className="max-w-md space-y-4">
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <p className="text-sm text-slate-600">
            An unexpected application error occurred. Please try again.
          </p>
          <button
            type="button"
            onClick={reset}
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:opacity-90"
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
