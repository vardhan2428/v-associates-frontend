
"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { requestOtp, verifyOtp } from "@/services/auth";
import { useAuth } from "@/components/providers/auth-provider";
import Image from "next/image";

export default function AdminLoginPage() {
  const router = useRouter();

  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [expiresIn, setExpiresIn] = useState(60);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const { status, markAuthenticated } = useAuth();

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/admin/dashboard");
    }
  }, [status, router]);

  async function handleRequestOtp() {
    try {
      setIsLoading(true);
      setError("");
      setMessage("");

      const response = await requestOtp();

      setChallengeId(response.challengeId);
      setExpiresIn(response.expiresIn);
      setMessage(response.message);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to send OTP."
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!challengeId || otp.length !== 6) return;

    try {
      setIsLoading(true);
      setError("");

      const data = await verifyOtp(challengeId, otp);

      if (!data.accessToken) {
        throw new Error("Authentication token missing from response.");
      }

      markAuthenticated();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "OTP verification failed."
      );
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-lg">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-xl">
            <Image
              src="/images/v-associates-logo.png"
              alt="V Associates logo"
              width={64}
              height={64}
              priority
              className="h-14 w-14 object-contain"
            />
          </div>

          <h1 className="font-brand text-3xl font-semibold tracking-[0.005em] text-primary">
            V Associates
          </h1>

          <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
            Administration Portal
          </p>
        </div>

        {!challengeId ? (
          <div>

            <p className="mt-2 text-sm text-muted-foreground">
              Request a secure one-time password to access your
              administration dashboard.
            </p>

            <Button
              className="mt-7 w-full"
              size="lg"
              onClick={handleRequestOtp}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" />
                  Sending OTP...
                </>
              ) : (
                <>
                  Request OTP
                  <ArrowRight />
                </>
              )}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleVerifyOtp}>
            <h2 className="text-lg font-semibold text-primary">
              Verify Your OTP
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              Enter the six-digit verification code sent to your
              registered Owner email.
            </p>

            <label
              htmlFor="otp"
              className="mt-6 block text-sm font-medium text-primary"
            >
              One-time password
            </label>

            <input
              id="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, ""))
              }
              placeholder="000000"
              className="mt-2 h-12 w-full rounded-lg border border-border bg-background px-4 text-center text-xl font-semibold tracking-[0.5em] text-primary outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              required
            />

            <p className="mt-2 text-xs text-muted-foreground">
              OTP expires in {expiresIn} seconds.
            </p>

            <Button
              type="submit"
              className="mt-6 w-full"
              size="lg"
              disabled={isLoading || otp.length !== 6}
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  Verify and Continue
                  <ArrowRight />
                </>
              )}
            </Button>

            <button
              type="button"
              onClick={() => {
                setChallengeId(null);
                setOtp("");
                setError("");
                setMessage("");
              }}
              className="mt-4 w-full text-sm text-muted-foreground hover:text-primary"
              disabled={isLoading}
            >
              Back
            </button>
          </form>
        )}

        {message && (
          <p className="mt-5 rounded-lg border border-success/25 bg-success-soft p-3 text-sm text-success">
            {message}
          </p>
        )}

        {error && (
          <p className="mt-5 rounded-lg border border-destructive/25 bg-destructive-soft p-3 text-sm text-destructive">
            {error}
          </p>
        )}

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Secure access · Authorized Users only
        </p>
      </div>
    </main>
  );
}
