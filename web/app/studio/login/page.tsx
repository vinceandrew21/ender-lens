"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Wordmark } from "@/components/brand";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const f = new FormData(e.currentTarget);
    const { error } = await authClient.signIn.email({ email: String(f.get("email")), password: String(f.get("password")) });
    setBusy(false);
    if (error) return setError(error.message ?? "Wrong email or password");
    router.replace("/studio");
  }

  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-3xl border border-line bg-card p-8 shadow-sm">
        <Wordmark />
        <h1 className="font-display text-2xl">Studio login</h1>
        <label className="block space-y-1.5 text-sm font-medium">Email<input name="email" type="email" required autoComplete="email" className="w-full rounded-xl border border-line px-4 py-2.5" /></label>
        <label className="block space-y-1.5 text-sm font-medium">Password<input name="password" type="password" required autoComplete="current-password" className="w-full rounded-xl border border-line px-4 py-2.5" /></label>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button disabled={busy} className="btn-primary w-full rounded-full py-3 font-medium disabled:opacity-60">{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}
