"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Mail } from "lucide-react";
import { useToast } from "@/components/toast-provider";
import { apiClient, getApiErrorMessage } from "@/lib/api-client";

function VerifyEmailForm() {
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const email = searchParams.get("email") ?? "";

  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const [resendEmail, setResendEmail] = useState(email);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  function validate(): string {
    if (token.trim() === "") return "Verification token is required.";
    if (token.trim().length < 32) {
      return "Verification token must be at least 32 characters.";
    }
    return "";
  }

  async function handleSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setServerError("");

    const validationError = validate();
    setError(validationError);
    if (validationError) {
        return;
    }

    setLoading(true);
    try {
      await apiClient.post("/auth/verify-email", {
        token: token.trim()
      });
      setVerified(true);
      showToast("Email verified successfully!");
    } catch (error) {
      setServerError(getApiErrorMessage(error, "An error occurred while verifying your email."));
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setServerError("");
    if (resendEmail.trim() === "") {
      setServerError("Enter your AIUB email to resend the token.");
      return;
    }

    setResending(true);
    try {
      const res = await apiClient.post("/auth/resend-verification", {
        email: resendEmail.trim().toLowerCase(),
      });

      showToast(res.data?.message || "New verification token sent.");
      setCooldown(60);
      const timer = setInterval(() => {
        setCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (error) {
      setServerError(getApiErrorMessage(error, "Could not resend token."));
    } finally {
      setResending(false);
    }
  }

  if (verified) {
    return (
      <div className="w-full max-w-md rounded-lg border border-border bg-card p-6 text-center sm:p-8">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <h1 className="mt-4 font-serif text-2xl font-bold text-foreground">
          Email verified
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your AIUB account is now active. You can log in to post listings and
          make offers.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex w-full items-center justify-center rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Go to log in
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md rounded-lg border border-border bg-card p-6 sm:p-8">
      <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <Mail className="h-5 w-5" />
      </div>

      <h1 className="mt-4 font-serif text-2xl font-bold text-foreground">
        Check your AIUB outlook inbox
      </h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        {email ? (
          <>
            We sent a verification token to{" "}
            <span className="whitespace-nowrap font-medium text-foreground">{email}</span>. Paste
            it below to activate your account (expires in 15 minutes).
          </>
        ) : (
          "Paste the verification token from your AIUB inbox to activate your account (expires in 15 minutes)."
        )}
      </p>

      {serverError && (
        <p
          role="alert"
          className="mt-5 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {serverError}
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="token"
            className="block text-sm font-medium text-foreground"
          >
            Verification token
          </label>
          <input
            id="token"
            type="text"
            placeholder="Paste token from email"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className={`mt-1.5 w-full rounded-md border bg-background px-3 py-2 font-mono text-xs text-foreground placeholder:font-sans placeholder:text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring ${
              error ? "border-destructive" : "border-input"
            }`}
          />
          {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50 cursor-pointer"
        >
          {loading ? "Verifying..." : "Confirm email"}
        </button>
      </form>

      <div className="mt-6 border-t border-border pt-5">
        {email ? (
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              Didn&apos;t get the token or it expired?
            </p>
            <button
              type="button"
              onClick={handleResend}
              disabled={resending || cooldown > 0}
              className="whitespace-nowrap rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50 cursor-pointer"
            >
              {cooldown > 0
                ? `Resend (${cooldown}s)`
                : resending
                  ? "Sending..."
                  : "Resend token"}
            </button>
          </div>
        ) : (
          <>
            <p className="text-xs text-muted-foreground">
              Didn&apos;t get the token or it expired?
            </p>
            <div className="mt-2 flex gap-2">
              <input
                type="email"
                placeholder="22-47812-2@student.aiub.edu"
                value={resendEmail}
                onChange={(e) => setResendEmail(e.target.value)}
                className="flex-1 rounded-md border border-input bg-background px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <button
                type="button"
                onClick={handleResend}
                disabled={resending || cooldown > 0}
                className="whitespace-nowrap rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50 cursor-pointer"
              >
                {cooldown > 0
                  ? `Resend (${cooldown}s)`
                  : resending
                    ? "Sending..."
                    : "Resend token"}
              </button>
            </div>
          </>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between text-xs text-muted-foreground">
        <Link href="/register" className="hover:text-foreground hover:underline">
          Change email
        </Link>
        <Link href="/login" className="hover:text-foreground hover:underline">
          Back to log in
        </Link>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="h-80 w-full max-w-md rounded-lg border border-border bg-card" />
      }
    >
      <VerifyEmailForm />
    </Suspense>
  );
}