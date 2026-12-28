"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast-provider";
import { isAdminRole } from "@/types/api";

type Errors = {
    email?: string;
    password?: string;
};

export default function LoginPage() {
    const router = useRouter();
    const { showToast } = useToast();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errors, setErrors] = useState<Errors>({});
    const [serverError, setServerError] = useState("");
    const [loading, setLoading] = useState(false);

    const needsVerification = serverError.toLowerCase().includes("not verified");

    function validate(): Errors {
        const e: Errors = {};

        if(email.trim() === ""){
            e.email = "Email is required.";
        }
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            e.email = "Enter a valid email address.";
        }
        if (password.trim() === "") {
            e.password = "Password is required.";
        }
        return e;
    }

    async function handleSubmit(ev: React.FormEvent<HTMLFormElement>) {
        ev.preventDefault();
        setServerError("");

        const newErrors = validate();
        setErrors(newErrors);
        if(Object.keys(newErrors).length > 0) return;

        setLoading(true);
        try{
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
            });

            const data = await res.json().catch(() => null);
            if(!res.ok){
                setServerError(data?.message || "Invalid email or password.");
                return;
            }
            showToast("Welcome back!");
            router.push(isAdminRole(data?.user?.role) ? "/admin" : "/");
            router.refresh();
        } catch{
            setServerError("Unable to reach the server. Please try again later.");
        } finally {
            setLoading(false);
        }
    }

    function inputClass(hasError?: string) {
    return `mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring ${
      hasError ? "border-destructive" : "border-input"
    }`;
  }

  return (
    <div className="w-full max-w-md rounded-lg border border-border bg-card p-6 sm:p-8">
      <h1 className="font-serif text-2xl font-bold text-foreground">
        Log in to UniSwap
      </h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Sign in with your AIUB student email to manage listings and offers.
      </p>

      {serverError && (
        <div className="mt-5 space-y-2">
          <p
            role="alert"
            className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {serverError}
          </p>
          {needsVerification && (
            <p className="text-xs text-muted-foreground">
              Need to verify first?{" "}
              <Link
                href={`/verify-email?email=${encodeURIComponent(email.trim().toLowerCase())}`}
                className="font-medium text-foreground underline underline-offset-4"
              >
                Enter your verification token
              </Link>
              .
            </p>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-foreground"
          >
            AIUB student email
          </label>
          <input
            id="email"
            type="email"
            placeholder="22-47812-2@student.aiub.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass(errors.email || serverError)}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-destructive">{errors.email}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-foreground"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass(errors.password)}
          />
          {errors.password && (
            <p className="mt-1 text-xs text-destructive">{errors.password}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 w-full rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50 cursor-pointer"
        >
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to UniSwap?{" "}
        <Link
          href="/register"
          className="font-medium text-foreground underline underline-offset-4"
        >
          Register with AIUB email
        </Link>
      </p>
    </div>
  );
}