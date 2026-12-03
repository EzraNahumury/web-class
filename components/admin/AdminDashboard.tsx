"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ResponseCard } from "@/components/admin/ResponseCard";
import { exportCsv, exportJson } from "@/utils/export";
import { TAKEAWAY_OPTIONS, type FarewellResponse } from "@/types";

interface AdminDashboardProps {
  responses: FarewellResponse[];
  onLogout: () => void;
  onRefresh: () => void;
  refreshing: boolean;
}

type SortOrder = "newest" | "oldest";
type Filter = "all" | (typeof TAKEAWAY_OPTIONS)[number];

export function AdminDashboard({
  responses,
  onLogout,
  onRefresh,
  refreshing,
}: AdminDashboardProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<SortOrder>("newest");

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of responses) {
      for (const t of r.takeaway) {
        map.set(t, (map.get(t) ?? 0) + 1);
      }
    }
    return map;
  }, [responses]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = responses.filter((r) => {
      if (filter !== "all" && !r.takeaway.includes(filter)) return false;
      if (!q) return true;
      return (
        r.deep_question.toLowerCase().includes(q) ||
        r.impression.toLowerCase().includes(q) ||
        r.message.toLowerCase().includes(q)
      );
    });
    list = [...list].sort((a, b) => {
      const diff =
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return sort === "newest" ? -diff : diff;
    });
    return list;
  }, [responses, search, filter, sort]);

  const filters: Filter[] = ["all", ...TAKEAWAY_OPTIONS];

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-10 sm:px-8">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-8">
        <div>
          <p className="eyebrow mb-3">The Keeper&rsquo;s Desk</p>
          <h1 className="font-serif text-5xl font-medium leading-none text-charcoal">
            {responses.length}
            <span className="ml-3 font-serif text-2xl italic text-charcoal-soft">
              {responses.length === 1 ? "memory" : "memories"} collected
            </span>
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={onRefresh}
            loading={refreshing}
            className="px-5 py-2.5 text-xs"
          >
            Refresh
          </Button>
          <Button
            variant="ghost"
            onClick={onLogout}
            className="px-4 py-2.5 text-xs"
          >
            Sign out
          </Button>
        </div>
      </header>

      {/* Controls */}
      <section className="sticky top-0 z-10 -mx-6 mb-8 bg-cream/90 px-6 py-5 backdrop-blur-sm sm:-mx-8 sm:px-8">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search within answers..."
              className="flex-1 rounded-full border border-line bg-paper px-5 py-2.5 font-sans text-sm text-charcoal transition-colors focus:border-charcoal focus:outline-none"
            />
            <div className="flex gap-3">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOrder)}
                aria-label="Sort by date"
                className="rounded-full border border-line bg-paper px-4 py-2.5 font-sans text-sm text-charcoal focus:border-charcoal focus:outline-none"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
              <Button
                variant="outline"
                onClick={() => exportCsv(visible)}
                disabled={visible.length === 0}
                className="px-4 py-2.5 text-xs"
              >
                CSV
              </Button>
              <Button
                variant="outline"
                onClick={() => exportJson(visible)}
                disabled={visible.length === 0}
                className="px-4 py-2.5 text-xs"
              >
                JSON
              </Button>
            </div>
          </div>

          {/* Category filters */}
          <div className="flex flex-wrap gap-2">
            {filters.map((f) => {
              const active = filter === f;
              const label = f === "all" ? "All" : f;
              const count = f === "all" ? responses.length : counts.get(f) ?? 0;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`rounded-full border px-3.5 py-1.5 font-sans text-xs transition-colors ${
                    active
                      ? "border-charcoal bg-charcoal text-cream"
                      : "border-line bg-paper text-charcoal-soft hover:border-charcoal-soft/40"
                  }`}
                >
                  {label}
                  <span className="ml-1.5 tabular-nums opacity-70">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* List */}
      {visible.length === 0 ? (
        <p className="py-20 text-center font-serif text-xl italic text-charcoal-soft">
          {responses.length === 0
            ? "No memories have been shared yet."
            : "No answers match your filters."}
        </p>
      ) : (
        <div className="grid gap-5 pb-20">
          {visible.map((r, i) => (
            <ResponseCard key={r.id} response={r} index={i} />
          ))}
        </div>
      )}
    </main>
  );
}
