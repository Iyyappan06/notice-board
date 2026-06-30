"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/notices";
  const denied = searchParams.get("denied");

  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();

    try {
      if (mode === "sign-in") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.push(next);
        router.refresh();
      } else {
        // New sign-ups always land as "student". Promote to "admin"
        // from Supabase directly — see README.
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        setError(
          "Account created! Check your email to confirm, then sign in."
        );
        setMode("sign-in");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-10">
      <div
        className="w-full max-w-md rounded-3xl border p-10"
        style={{
          background: "rgba(17,24,39,0.9)",
          borderColor: "rgba(255,255,255,0.08)",
        }}
      >
        <h1
          className="text-3xl font-extrabold mb-2"
          style={{ color: "#F8FAFC" }}
        >
          {mode === "sign-in" ? "Sign In" : "Create Account"}
        </h1>
        <p className="mb-8" style={{ color: "#94A3B8" }}>
          {mode === "sign-in"
            ? "Sign in to publish and manage notices."
            : "Student accounts can view notices; ask an admin to upgrade your role for publishing access."}
        </p>

        {denied && (
          <div
            className="mb-6 rounded-2xl p-4 text-sm"
            style={{
              background: "rgba(244,63,94,0.12)",
              color: "#FB7185",
            }}
          >
            That page is for admins only. Sign in with an admin account to
            continue.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              className="block text-sm font-semibold mb-2"
              style={{ color: "#CBD5E1" }}
            >
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl px-4 py-3"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "#F8FAFC",
              }}
            />
          </div>

          <div>
            <label
              className="block text-sm font-semibold mb-2"
              style={{ color: "#CBD5E1" }}
            >
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl px-4 py-3"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "#F8FAFC",
              }}
            />
          </div>

          {error && (
            <p style={{ color: "#FB7185" }} className="text-sm">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl py-3 font-bold"
            style={{
              background: "linear-gradient(135deg,#7C3AED,#06B6D4)",
              color: "#FFFFFF",
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading
              ? "Please wait…"
              : mode === "sign-in"
              ? "Sign In"
              : "Sign Up"}
          </button>
        </form>

        <button
          onClick={() => setMode(mode === "sign-in" ? "sign-up" : "sign-in")}
          className="mt-6 text-sm font-semibold"
          style={{ color: "#A78BFA" }}
        >
          {mode === "sign-in"
            ? "Need an account? Sign up"
            : "Already have an account? Sign in"}
        </button>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
