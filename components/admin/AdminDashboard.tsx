"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ResponseCard } from "@/components/admin/ResponseCard";
import { QuestionDeck } from "@/components/admin/QuestionDeck";
import { TakeawayChart } from "@/components/admin/TakeawayChart";
import { MessageWall } from "@/components/admin/MessageWall";
import { exportCsv, exportJson } from "@/utils/export";
import { TAKEAWAY_OPTIONS, type FarewellResponse } from "@/types";

interface AdminDashboardProps {
  responses: FarewellResponse[];
  onLogout: () => void;
  onRefresh: () => void;
  onDelete: (id: string) => Promise<void>;
  refreshing: boolean;
}

type SortOrder = "newest" | "oldest";
type Filter = "all" | (typeof TAKEAWAY_OPTIONS)[number];
type Tab = "responden" | "pesan" | "kesan" | "questions" | "grafik";

const PAGE_SIZE = 6;

export function AdminDashboard({
  responses,
  onLogout,
  onRefresh,
  onDelete,
  refreshing,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<Tab>("responden");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<SortOrder>("newest");
  const [page, setPage] = useState(1);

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

  // Reset to the first page whenever the filtered list changes shape — done
  // during render (store-previous-value pattern), not in an effect.
  const listKey = `${search}|${filter}|${sort}|${responses.length}`;
  const [prevKey, setPrevKey] = useState(listKey);
  if (listKey !== prevKey) {
    setPrevKey(listKey);
    setPage(1);
  }

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const paged = visible.slice(start, start + PAGE_SIZE);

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

      {/* Tabs */}
      <nav className="mt-6 flex gap-2" aria-label="Admin sections">
        {([
          ["responden", "Responden", responses.length],
          ["pesan", "Pesan", responses.length],
          ["kesan", "Kesan", responses.length],
          ["questions", "Pertanyaan", responses.length],
          ["grafik", "Grafik", responses.length],
        ] as const).map(([key, label, count]) => {
          const active = tab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              aria-current={active ? "page" : undefined}
              className={`rounded-full border px-5 py-2 font-sans text-sm transition-colors ${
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
      </nav>

      {tab === "questions" ? (
        <div className="mt-8">
          <QuestionDeck responses={responses} />
        </div>
      ) : tab === "grafik" ? (
        <div className="mt-8">
          <TakeawayChart responses={responses} />
        </div>
      ) : tab === "pesan" ? (
        <div className="mt-8">
          <MessageWall responses={responses} field="message" />
        </div>
      ) : tab === "kesan" ? (
        <div className="mt-8">
          <MessageWall responses={responses} field="impression" />
        </div>
      ) : (
        <>
          {/* Controls */}
          <section className="sticky top-0 z-10 -mx-6 mb-8 mt-6 bg-cream/90 px-6 py-5 backdrop-blur-sm sm:-mx-8 sm:px-8">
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
                  const count =
                    f === "all" ? responses.length : counts.get(f) ?? 0;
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
                      <span className="ml-1.5 tabular-nums opacity-70">
                        {count}
                      </span>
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
            <>
              <div className="grid gap-5">
                {paged.map((r, i) => (
                  <ResponseCard
                    key={r.id}
                    response={r}
                    index={start + i}
                    onDelete={onDelete}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <nav
                  className="flex flex-wrap items-center justify-center gap-2 py-10"
                  aria-label="Pagination"
                >
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="rounded-full border border-line bg-paper px-4 py-2 font-sans text-xs text-charcoal-soft transition-colors hover:border-charcoal-soft/40 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    &larr; Prev
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setPage(n)}
                        aria-current={n === currentPage ? "page" : undefined}
                        className={`min-w-9 rounded-full border px-3 py-2 font-sans text-xs tabular-nums transition-colors ${
                          n === currentPage
                            ? "border-charcoal bg-charcoal text-cream"
                            : "border-line bg-paper text-charcoal-soft hover:border-charcoal-soft/40"
                        }`}
                      >
                        {n}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="rounded-full border border-line bg-paper px-4 py-2 font-sans text-xs text-charcoal-soft transition-colors hover:border-charcoal-soft/40 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next &rarr;
                  </button>
                </nav>
              )}
            </>
          )}
        </>
      )}
    </main>
  );
}
