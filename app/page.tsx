import Link from "next/link";
import { ArrowRight, KanbanSquare, NotebookPen, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const highlights = [
  {
    icon: NotebookPen,
    title: "Notes that stay alive",
    description:
      "Write rich collaborative notes with headings, checklists, slash actions, and live multi-user sync.",
  },
  {
    icon: KanbanSquare,
    title: "A board that stays easy",
    description:
      "Manage work with editable columns, quick card details, due dates, labels, and linked docs.",
  },
  {
    icon: Sparkles,
    title: "Built for one team first",
    description:
      "Private by default, cheap to run on Firebase, and shaped for a fast-moving internal team.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(231,162,97,0.22),_transparent_30%),radial-gradient(circle_at_top_right,_rgba(77,124,107,0.18),_transparent_28%),linear-gradient(180deg,_#fcfaf6_0%,_#f6f1e8_100%)]">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-6 sm:px-8 lg:px-10">
        <header className="flex items-center justify-between rounded-full border border-white/70 bg-white/70 px-5 py-3 shadow-[0_20px_50px_rgba(83,63,37,0.08)] backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent-1)] text-sm font-semibold text-[var(--surface-0)]">
              B
            </div>
            <div>
              <p className="font-display text-xl tracking-tight text-[var(--ink-1)]">
                Boardly
              </p>
              <p className="text-xs uppercase tracking-[0.24em] text-[var(--ink-3)]">
                Notes + Kanban
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" className="hidden sm:inline-flex">
              <Link href="/login">Log in</Link>
            </Button>
            <Button asChild>
              <Link href="/login">
                Open workspace
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </header>

        <section className="grid flex-1 items-center gap-16 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
          <div className="space-y-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line-1)] bg-white/80 px-4 py-2 text-sm text-[var(--ink-2)] shadow-sm">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[var(--accent-1)]" />
              Private team workspace, built for real work
            </div>
            <div className="space-y-6">
              <h1 className="max-w-3xl font-display text-5xl leading-[1.02] tracking-tight text-[var(--ink-1)] sm:text-6xl lg:text-7xl">
                Keep your docs and your board in the same room.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-[var(--ink-2)] sm:text-xl">
                Boardly blends a warm, clean writing surface with a lightweight Kanban workflow so your team can draft, plan, and ship without bouncing between tools.
              </p>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/login">
                  Start the workspace
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="secondary"
                className="border border-[var(--line-1)]"
              >
                <Link href="/app">Jump to app</Link>
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-x-10 top-8 h-32 rounded-full bg-[rgba(231,162,97,0.24)] blur-3xl" />
            <div className="relative grid gap-4 rounded-[32px] border border-white/80 bg-white/82 p-5 shadow-[0_32px_120px_rgba(86,60,26,0.18)] backdrop-blur">
              <div className="rounded-[24px] border border-[var(--line-1)] bg-[var(--surface-1)] p-5">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <p className="font-display text-2xl text-[var(--ink-1)]">
                      Launch planning
                    </p>
                    <p className="text-sm text-[var(--ink-3)]">
                      One note, one board, one clear plan.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[rgba(77,124,107,0.14)] px-3 py-1 text-xs font-semibold text-[var(--accent-2)]">
                      Synced
                    </span>
                    <span className="rounded-full bg-[rgba(231,162,97,0.16)] px-3 py-1 text-xs font-semibold text-[var(--accent-1)]">
                      Live
                    </span>
                  </div>
                </div>
                <div className="space-y-3 rounded-[22px] bg-white px-4 py-4 shadow-inner shadow-[rgba(99,69,37,0.08)]">
                  <div className="h-3 w-40 rounded-full bg-[rgba(70,51,34,0.12)]" />
                  <div className="h-3 w-full rounded-full bg-[rgba(70,51,34,0.08)]" />
                  <div className="h-3 w-5/6 rounded-full bg-[rgba(70,51,34,0.08)]" />
                  <div className="grid grid-cols-2 gap-3 pt-3">
                    <div className="rounded-2xl border border-dashed border-[rgba(77,124,107,0.28)] bg-[rgba(77,124,107,0.08)] px-3 py-4 text-sm text-[var(--ink-2)]">
                      /heading
                    </div>
                    <div className="rounded-2xl border border-dashed border-[rgba(231,162,97,0.28)] bg-[rgba(231,162,97,0.1)] px-3 py-4 text-sm text-[var(--ink-2)]">
                      /checklist
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 rounded-[24px] border border-[var(--line-1)] bg-[var(--surface-1)] p-5 lg:grid-cols-3">
                {["To do", "In progress", "Done"].map((column, index) => (
                  <div
                    key={column}
                    className="rounded-[20px] bg-white p-4 shadow-[0_18px_40px_rgba(73,52,26,0.08)]"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <p className="font-semibold text-[var(--ink-1)]">{column}</p>
                      <span className="text-xs text-[var(--ink-3)]">0{index + 2}</span>
                    </div>
                    <div className="space-y-3">
                      <div className="rounded-2xl border border-[var(--line-1)] bg-[var(--surface-0)] p-3">
                        <p className="text-sm font-semibold text-[var(--ink-1)]">
                          {index === 0
                            ? "Shape the launch note"
                            : index === 1
                              ? "Sync card metadata"
                              : "Homepage polish"}
                        </p>
                        <p className="mt-2 text-xs text-[var(--ink-3)]">
                          Linked to a note. Assigned. Ready to move.
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 pb-12 md:grid-cols-3">
          {highlights.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="rounded-[28px] border border-white/80 bg-white/78 p-6 shadow-[0_24px_60px_rgba(93,65,31,0.08)] backdrop-blur"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--surface-2)] text-[var(--accent-2)]">
                <Icon className="size-5" />
              </div>
              <h2 className="font-display text-2xl text-[var(--ink-1)]">{title}</h2>
              <p className="mt-3 leading-7 text-[var(--ink-2)]">{description}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
