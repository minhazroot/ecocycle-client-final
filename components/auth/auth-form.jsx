"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "./provider";
import { homeFor } from "@/lib/api";
export default function AuthForm({ register = false }) {
  const { user, refresh, refetch } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    if (user) router.replace(homeFor(user.role));
  }, [user, router]);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = register
        ? await authClient.signUp.email({ ...fields })
        : await authClient.signIn.email(fields);
      if (r.error) throw new Error(r.error.message);
      await refetch();
      const u = await refresh();
      if (u) router.replace(homeFor(u.role));
      else throw new Error("Could not load account. Please sign in again.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  async function google() {
    setBusy(true);
    setError("");
    try {
      const r = await authClient.signIn.social({
        provider: "google",
        callbackURL: window.location.origin + "/login",
      });
      if (r?.error) throw new Error(r.error.message);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  return (
    <section className="section wrapper">
      <div className="panel mx-auto max-w-md p-7">
        <h1 className="headline">
          {register ? "Create your account" : "Welcome back"}
        </h1>
        <p className="muted mt-2 mb-6">
          {register
            ? "Join EcoCycle as a customer."
            : "Sign in to access your dashboard."}
        </p>
        <form onSubmit={submit} className="grid gap-4">
          {register && (
            <label className="field">
              Full name
              <input name="name" required autoComplete="name" />
            </label>
          )}
          <label className="field">
            Email
            <input name="email" type="email" required autoComplete="email" />
          </label>
          {register && (
            <label className="field">
              Phone
              <input
                name="phone"
                type="tel"
                minLength={7}
                maxLength={20}
                required
                autoComplete="tel"
              />
            </label>
          )}
          <label className="field">
            Password
            <input
              name="password"
              type="password"
              minLength={8}
              required
              autoComplete={register ? "new-password" : "current-password"}
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy}>
            {busy ? "Please wait…" : register ? "Register" : "Login"}
          </Button>
        </form>
        <Button
          onClick={google}
          disabled={busy}
          variant="outline"
          className="mt-4 w-full"
        >
          Continue with Google
        </Button>
        <p className="mt-5 text-sm">
          {register ? "Already registered?" : "New to EcoCycle?"}{" "}
          <Link
            className="font-bold text-primary"
            href={register ? "/login" : "/register"}
          >
            {register ? "Login" : "Create account"}
          </Link>
        </p>
      </div>
    </section>
  );
}
