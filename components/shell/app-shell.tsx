"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LoaderCircle } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { Sidebar } from "@/components/shell/sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { status } = useAuth();
  const { loading } = useWorkspace();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [router, status]);

  if (status === "loading" || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="glass-panel flex items-center gap-3 rounded-full px-5 py-4 text-sm text-[var(--ink-2)]">
          <LoaderCircle className="size-4 animate-spin" />
          Preparing your workspace
        </div>
      </div>
    );
  }

  if (status !== "authenticated") {
    return null;
  }

  return (
    <div className="min-h-screen p-3 sm:p-4">
      <div className="mx-auto grid min-h-[calc(100vh-1.5rem)] max-w-[1880px] gap-3 xl:grid-cols-[320px_minmax(0,1fr)]">
        <Sidebar />
        <section className="glass-panel min-h-full rounded-[32px] p-3 shadow-[0_20px_80px_rgba(68,47,23,0.08)] sm:p-4">
          {children}
        </section>
      </div>
    </div>
  );
}
