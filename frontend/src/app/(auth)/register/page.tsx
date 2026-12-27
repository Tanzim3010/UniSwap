"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { registerSchema } from "@/lib/register-schema";
import { useToast } from "@/components/toast-provider";


type Errors = {
    displayName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;   
};

const AIUB_EMAIL = /^\d{2}-\d{5}-\d@student\.aiub\.edu$/i;

export default function RegisterPage() {
    const router  = useRouter();
    const { showToast } = useToast();
    const [displayName, setDisplayName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errors, setErrors] = useState<Errors>({});
    const [serverError, setServerError] = useState("");
    const [loading, setLoading] = useState(false);

    function validate(): Errors {
        const e: Errors = {};

        if(displayName.trim() === "") {
            e.displayName = "Display name is required.";
        } else if(displayName.trim().length < 2) {
            e.displayName = "Display name must be at least 2 characters long.";
        }
        if(email.trim() === "") {
            e.email = "Email is required.";
        }
        else if(!AIUB_EMAIL.test(email.trim())) {
            e.email = "Email must match XX-XXXXX@student.aiub.edu";
        }
        if(password.trim() === "") {
            e.password = "Password is required.";
        } else if(password.trim().length < 6) {
            e.password = "Password must be at least 6 characters long.";
        }
        if(confirmPassword.trim() === "") {
            e.confirmPassword = "Please confirm your password.";
        } else if(password.trim() !== confirmPassword.trim()) {
            e.confirmPassword = "Passwords do not match.";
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
                const res = await fetch("/api/auth/register", {
                    method: "POST",
                    headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({
                        displayName: displayName.trim(),
                        email: email.trim(),
                        password: password.trim(),
                        confirmPassword,
                    }),
                });
                
                const data = await res.json().catch(() => null);
                if(!res.ok) {
                    setServerError(data?.message || "An error occurred during registration.");
                } else {
                    showToast("Account created! Check your AIUB outlook inbox to verify.");
                    router.push(
                      `/verify-email?email=${encodeURIComponent(email.trim().toLowerCase())}`,
                    );  
                }
            } catch (error) {
                console.error("Error during registration:", error);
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
        Create a UniSwap account
      </h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Use your AIUB student email to post listings and make offers.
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
          <label htmlFor="displayName" className="block text-sm font-medium text-foreground">
            Display name
          </label>
          <input
            id="displayName"
            type="text"
            placeholder="e.g. John Doe"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className={inputClass(errors.displayName)}
          />
          {errors.displayName && (
            <p className="mt-1 text-xs text-destructive">{errors.displayName}</p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-foreground">
            AIUB student email
          </label>
          <input
            id="email"
            type="email"
            placeholder="2X-XXXXX-X@student.aiub.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass(errors.email)}
          />
          {errors.email ? (
            <p className="mt-1 text-xs text-destructive">{errors.email}</p>
          ) : (
            <p className="mt-1 text-xs text-muted-foreground">
              Must end in @student.aiub.edu
            </p>
          )}
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-foreground">
            Password
          </label>
          <input
            id="password"
            type="password"
            placeholder="Minimum 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass(errors.password)}
          />
          {errors.password && (
            <p className="mt-1 text-xs text-destructive">{errors.password}</p>
          )}
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-foreground">
            Confirm password
          </label>
          <input
            id="confirmPassword"
            type="password"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={inputClass(errors.confirmPassword)}
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-destructive">{errors.confirmPassword}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 w-full rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50 cursor-pointer"
        >
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-foreground underline underline-offset-4">
          Log in
        </Link>
      </p>
    </div>
  );
}