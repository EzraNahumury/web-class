"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/Button";

interface AdminLoginProps {
  onSuccess: () => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        onSuccess();
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Login gagal.");
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="eyebrow mb-4">Private · Keeper of the Book</p>
        <h1 className="font-serif text-4xl font-medium text-charcoal">
          Admin Access
        </h1>
        <p className="mt-3 font-sans text-sm leading-relaxed text-charcoal-soft">
          Halaman ini hanya untuk pengelola. Masukkan password untuk membaca
          kenangan yang terkumpul.
        </p>

        <form onSubmit={handleSubmit} className="mt-8">
          <label
            htmlFor="admin-password"
            className="mb-2 block font-sans text-xs uppercase tracking-[0.18em] text-charcoal-soft"
          >
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-[var(--radius-card)] border border-line bg-paper px-4 py-3 font-sans text-base text-charcoal transition-colors focus:border-charcoal focus:outline-none"
            required
          />

          {error && (
            <p role="alert" className="mt-3 text-sm text-terracotta">
              {error}
            </p>
          )}

          <Button type="submit" loading={loading} className="mt-6 w-full">
            Enter
          </Button>
        </form>
      </motion.div>
    </main>
  );
}
