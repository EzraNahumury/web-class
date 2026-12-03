"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import type { FarewellResponse } from "@/types";

type Status = "checking" | "unauth" | "loading" | "ready" | "error";

export function AdminApp() {
  const [status, setStatus] = useState<Status>("checking");
  const [responses, setResponses] = useState<FarewellResponse[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchResponses = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setStatus("loading");
    setError(null);
    try {
      const res = await fetch("/api/admin/responses", { cache: "no-store" });
      if (res.status === 401) {
        setStatus("unauth");
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Gagal memuat data.");
        setStatus("error");
        return;
      }
      const data = await res.json();
      setResponses(data.responses ?? []);
      setStatus("ready");
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setStatus("error");
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/session", { cache: "no-store" });
        const data = await res.json().catch(() => ({ authenticated: false }));
        if (!active) return;
        if (data.authenticated) {
          void fetchResponses();
        } else {
          setStatus("unauth");
        }
      } catch {
        if (active) setStatus("unauth");
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchResponses]);

  const deleteResponse = useCallback(async (id: string) => {
    const res = await fetch(`/api/admin/responses/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      throw new Error("delete failed");
    }
    setResponses((prev) => prev.filter((r) => r.id !== id));
  }, []);

  async function handleLogout() {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {
      /* ignore network error on logout */
    }
    setResponses([]);
    setStatus("unauth");
  }

  if (status === "checking" || status === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="font-serif text-xl italic text-charcoal-soft">
          Opening the book&hellip;
        </p>
      </main>
    );
  }

  if (status === "unauth") {
    return <AdminLogin onSuccess={() => fetchResponses()} />;
  }

  if (status === "error") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-serif text-2xl italic text-charcoal">
          {error ?? "Something went wrong."}
        </p>
        <button
          type="button"
          onClick={() => fetchResponses()}
          className="eyebrow underline-offset-4 hover:underline"
        >
          Try again
        </button>
      </main>
    );
  }

  return (
    <AdminDashboard
      responses={responses}
      onLogout={handleLogout}
      onRefresh={() => fetchResponses(true)}
      onDelete={deleteResponse}
      refreshing={refreshing}
    />
  );
}
