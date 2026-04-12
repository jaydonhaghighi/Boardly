"use client";

import Link from "next/link";
import { FileText, KanbanSquare, Search } from "lucide-react";
import type { SearchResult } from "@/lib/types";
import { cn } from "@/lib/utils";

export function SearchPanel({
  query,
  results,
  className,
  onSelect,
}: {
  query: string;
  results: SearchResult[];
  className?: string;
  onSelect?: () => void;
}) {
  if (!query.trim()) {
    return (
      <div className={cn("rounded-[28px] border border-[var(--line-1)] bg-white p-5", className)}>
        <div className="flex items-center gap-3 text-[var(--ink-3)]">
          <Search className="size-4" />
          <p className="text-sm">Search notes and cards in this project.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("rounded-[28px] border border-[var(--line-1)] bg-white p-3", className)}>
      {results.length === 0 ? (
        <div className="rounded-[22px] bg-[var(--surface-1)] px-4 py-4 text-sm text-[var(--ink-3)]">
          No matches for “{query}”.
        </div>
      ) : (
        <div className="space-y-2">
          {results.map((result) => (
            <Link
              key={`${result.type}-${result.id}`}
              className="flex items-start gap-3 rounded-[22px] px-4 py-3 transition hover:bg-[var(--surface-1)]"
              href={result.href}
              onClick={onSelect}
            >
              <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--surface-1)] text-[var(--accent-2)]">
                {result.type === "document" ? (
                  <FileText className="size-4" />
                ) : (
                  <KanbanSquare className="size-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold text-[var(--ink-1)]">
                    {result.title}
                  </p>
                  <span className="rounded-full bg-[rgba(77,124,107,0.12)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent-2)]">
                    {result.badge}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-[var(--ink-3)]">
                  {result.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
