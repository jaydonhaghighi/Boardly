"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthEmulator, useFirestoreEmulator } from "@/lib/firebase/client";

export function LoginScreen() {
  const router = useRouter();
  const { signInWithEmail, signInWithGoogle, signUpWithEmail, status, error } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setLocalError(null);

    try {
      if (mode === "login") {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail(name, email, password);
      }

      router.replace("/app");
    } catch (submitError) {
      setLocalError(
        submitError instanceof Error ? submitError.message : "Unable to continue.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleAuth() {
    setSubmitting(true);
    setLocalError(null);

    try {
      await signInWithGoogle();
      router.replace("/app");
    } catch (submitError) {
      setLocalError(
        submitError instanceof Error ? submitError.message : "Unable to continue.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[0.95fr_1.05fr]">
      <section className="hidden bg-[linear-gradient(160deg,_rgba(77,124,107,0.94),_rgba(55,86,74,0.98))] px-10 py-10 text-white lg:flex">
        <div className="flex w-full flex-col justify-between rounded-[36px] border border-white/15 bg-white/6 p-10 backdrop-blur">
          <div className="space-y-4">
            <p className="text-sm uppercase tracking-[0.24em] text-white/70">Boardly</p>
            <h1 className="max-w-xl font-display text-6xl leading-[1.02] tracking-tight">
              Notes and tasks should feel like the same conversation.
            </h1>
            <p className="max-w-lg text-lg leading-8 text-white/78">
              Create a private workspace, draft collaboratively, and turn ideas into board cards without leaving the project.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              "True multi-user notes",
              "Low-cost Firebase backend",
              "Simple custom Kanban",
            ].map((item) => (
              <div
                key={item}
                className="rounded-[26px] border border-white/10 bg-white/7 p-5 text-sm text-white/80"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-10 sm:px-8">
        <div className="glass-panel w-full max-w-lg rounded-[36px] p-8 shadow-[0_28px_90px_rgba(79,58,30,0.14)]">
          <div className="mb-8 space-y-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-1)] text-sm font-semibold text-white">
              B
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-[rgba(77,124,107,0.12)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-2)]">
                Auth: {useAuthEmulator ? "Emulator" : "Live Firebase"}
              </span>
              <span className="rounded-full bg-[rgba(201,127,61,0.12)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-1)]">
                Firestore: {useFirestoreEmulator ? "Emulator" : "Live Firebase"}
              </span>
            </div>
            <h2 className="font-display text-4xl tracking-tight text-[var(--ink-1)]">
              {mode === "login" ? "Welcome back" : "Start your workspace"}
            </h2>
            <p className="leading-7 text-[var(--ink-2)]">
              {mode === "login"
                ? "Sign in with Google or email to pick up where the team left off."
                : "Create the first owner account. Boardly will bootstrap your workspace automatically."}
            </p>
          </div>

          <div className="mb-6 flex rounded-full bg-[rgba(111,89,67,0.08)] p-1">
            <button
              className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${
                mode === "login"
                  ? "bg-white text-[var(--ink-1)] shadow-sm"
                  : "text-[var(--ink-2)]"
              }`}
              onClick={() => setMode("login")}
              type="button"
            >
              Log in
            </button>
            <button
              className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${
                mode === "signup"
                  ? "bg-white text-[var(--ink-1)] shadow-sm"
                  : "text-[var(--ink-2)]"
              }`}
              onClick={() => setMode("signup")}
              type="button"
            >
              Create account
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {mode === "signup" ? (
              <Input
                autoComplete="name"
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
                required
                value={name}
              />
            ) : null}
            <Input
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@team.com"
              required
              type="email"
              value={email}
            />
            <Input
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength={6}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              required
              type="password"
              value={password}
            />
            {(localError || error) && (
              <div className="rounded-2xl border border-[rgba(201,81,66,0.2)] bg-[rgba(201,81,66,0.08)] px-4 py-3 text-sm text-[var(--danger)]">
                {localError || error}
              </div>
            )}
            <Button className="w-full" disabled={submitting || status === "loading"} type="submit">
              {submitting ? <LoaderCircle className="size-4 animate-spin" /> : null}
              {mode === "login" ? "Continue with email" : "Create account"}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-4 text-xs uppercase tracking-[0.2em] text-[var(--ink-3)]">
            <div className="h-px flex-1 bg-[var(--line-1)]" />
            or
            <div className="h-px flex-1 bg-[var(--line-1)]" />
          </div>

          <Button
            className="w-full border border-[var(--line-1)]"
            disabled={submitting}
            onClick={handleGoogleAuth}
            variant="secondary"
          >
            {submitting ? <LoaderCircle className="size-4 animate-spin" /> : null}
            Continue with Google
          </Button>
        </div>
      </section>
    </div>
  );
}
