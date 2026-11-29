"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import { inputClass } from "@/components/dashboard/ui";

export function LoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [mode, setMode] = React.useState<"sign-in" | "sign-up">("sign-in");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState<string | null>(null);
  const configured = Boolean(getSupabaseConfig());

  async function sendReset() {
    setError(null);
    setMessage(null);
    if (!configured) {
      setError("Supabase is not configured. Add your credentials to .env.local and restart the dev server.");
      return;
    }
    if (!email.trim()) {
      setError("Enter your email address first, then request a reset link.");
      return;
    }
    setBusy(true);
    try {
      const supabase = createClient();
      const result = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/login`,
      });
      if (result.error) {
        setError(result.error.message);
      } else {
        setMessage("Password reset link sent. Check your inbox.");
      }
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not reach Supabase. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (!configured) {
      setError("Supabase is not configured. Add your credentials to .env.local and restart the dev server.");
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const result =
        mode === "sign-in"
          ? await supabase.auth.signInWithPassword({ email, password })
          : await supabase.auth.signUp({
              email,
              password,
              options: {
                emailRedirectTo: `${window.location.origin}/login`,
                data: { full_name: "User" },
              },
            });

      if (result.error) {
        setError(result.error.message);
      } else if (mode === "sign-up" && !result.data.session) {
        setMessage("Account created. Check your email to confirm before signing in.");
      } else {
        router.replace(nextPath);
        router.refresh();
      }
    } catch (caught) {
      const message =
        caught instanceof Error
          ? caught.message
          : "Something went wrong while contacting Supabase.";
      setError(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-transparent px-4 py-10 text-foreground font-sans">
      <section className="glass-surface w-full max-w-md rounded-2xl p-6 sm:p-8 shadow-xl text-card-foreground">
        <Link href="/" className="inline-flex items-center gap-2.5 group">
          <span className="text-lg font-extrabold tracking-tight text-foreground">
            Life OS
          </span>
        </Link>

        <div className="mt-6">
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            {mode === "sign-in" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
            {mode === "sign-in"
              ? "Sign in to access your personal productivity dashboard."
              : "Register to begin tracking your tasks, habits, and everyday life."}
          </p>
        </div>

        {!configured ? (
          <div className="mt-4 rounded-lg border border-brand/20 bg-brand-soft p-3 text-xs leading-relaxed text-brand-ink font-medium">
            Copy <code>.env.example</code> to <code>.env.local</code> and add your Supabase credentials.
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs leading-relaxed text-destructive font-medium"
          >
            {error}
          </div>
        ) : null}
        {message ? (
          <div
            role="status"
            className="mt-4 rounded-lg border border-success/20 bg-success-soft p-3 text-xs leading-relaxed text-success-ink font-medium"
          >
            {message}
          </div>
        ) : null}

        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="auth-email"
              className="mb-1 block text-xs font-bold text-foreground"
            >
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label
                htmlFor="auth-password"
                className="block text-xs font-bold text-foreground"
              >
                Password
              </label>
              {mode === "sign-in" ? (
                <button
                  type="button"
                  onClick={() => void sendReset()}
                  className="text-[11px] font-semibold text-muted-foreground underline underline-offset-2 hover:text-primary transition-colors"
                >
                  Forgot password?
                </button>
              ) : null}
            </div>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                autoComplete={
                  mode === "sign-in" ? "current-password" : "new-password"
                }
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={`${inputClass} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-1 my-auto flex h-7 items-center rounded-md px-2 text-[10px] font-bold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={busy || !configured}
            className="flex h-10 w-full items-center justify-center rounded-lg bg-[#204BD8] text-xs font-bold text-white shadow-xs hover:bg-[#204BD8]/90 transition-colors disabled:opacity-50"
          >
            {busy ? "Please wait..." : mode === "sign-in" ? "Sign In" : "Create Account"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-muted-foreground font-medium">
          {mode === "sign-in" ? "Don't have an account?" : "Already registered?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode((current) =>
                current === "sign-in" ? "sign-up" : "sign-in",
              );
              setError(null);
              setMessage(null);
            }}
            className="font-bold text-foreground underline underline-offset-2 hover:text-primary transition-colors"
          >
            {mode === "sign-in" ? "Create an account" : "Sign in here"}
          </button>
        </p>
      </section>
    </main>
  );
}
