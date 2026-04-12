"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { startTransition, useDeferredValue, useState } from "react";
import {
  Archive,
  ChevronRight,
  FilePlus2,
  FolderPlus,
  KanbanSquare,
  LogOut,
  Plus,
  Settings,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { useProject } from "@/components/providers/project-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { createDocument, createFolder } from "@/lib/firestore/documents";
import { createProject } from "@/lib/firestore/workspace";
import type { DocumentRecord, Folder } from "@/lib/types";
import { buildProjectSearchResults } from "@/lib/search/project-search";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SearchPanel } from "@/components/shell/search-panel";

export function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logOut } = useAuth();
  const { workspace, projects, membership } = useWorkspace();
  const { project, folders, documents, cards } = useProject();
  const [projectName, setProjectName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const deferredQuery = useDeferredValue(searchQuery);

  const searchResults = project
    ? buildProjectSearchResults({
        projectId: project.id,
        query: deferredQuery,
        documents,
        cards,
      })
    : [];

  const groupedDocuments = (() => {
    const activeDocuments = documents.filter((document) => !document.archivedAt);
    const byFolder = new Map<string | null, DocumentRecord[]>();

    activeDocuments.forEach((document) => {
      const existing = byFolder.get(document.folderId) ?? [];
      existing.push(document);
      byFolder.set(document.folderId, existing);
    });

    return byFolder;
  })();

  async function handleCreateProject() {
    if (!workspace || !user) {
      return;
    }

    try {
      const created = await createProject({
        workspaceId: workspace.id,
        createdBy: user.uid,
        name: projectName.trim() || "New project",
        description: "A fresh space for notes and board work.",
      });
      setProjectName("");
      startTransition(() => {
        router.push(`/app/project/${created.id}/board`);
      });
      toast.success("Project created.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to create project.");
    }
  }

  async function handleCreateFolder() {
    if (!workspace || !project || !user) {
      return;
    }

    const name = prompt("Folder name");
    if (!name?.trim()) {
      return;
    }

    try {
      await createFolder({
        workspaceId: workspace.id,
        projectId: project.id,
        createdBy: user.uid,
        name,
      });
      toast.success("Folder created.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to create folder.");
    }
  }

  async function handleCreateDocument(folder: Folder | null) {
    if (!workspace || !project || !user) {
      return;
    }

    try {
      const document = await createDocument({
        workspaceId: workspace.id,
        projectId: project.id,
        createdBy: user.uid,
        folderId: folder?.id ?? null,
      });
      startTransition(() => {
        router.push(`/app/project/${project.id}/doc/${document.id}`);
      });
      toast.success("Note created.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to create note.");
    }
  }

  return (
    <aside className="glass-panel flex h-full w-full max-w-sm flex-col rounded-[32px] border-r border-white/60 p-4 shadow-[0_20px_80px_rgba(68,47,23,0.08)]">
      <div className="rounded-[28px] bg-[rgba(255,255,255,0.84)] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-1)] text-sm font-semibold text-white">
            B
          </div>
          <div className="min-w-0">
            <p className="font-display text-2xl text-[var(--ink-1)]">Boardly</p>
            <p className="truncate text-sm text-[var(--ink-3)]">
              {workspace?.name ?? "Workspace"}
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3">
          <Input
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search notes and cards"
            value={searchQuery}
          />
          <SearchPanel
            className="max-h-64 overflow-hidden"
            onSelect={() => setSearchQuery("")}
            query={searchQuery}
            results={searchResults}
          />
        </div>
      </div>

      <div className="mt-4 rounded-[28px] border border-[var(--line-2)] bg-[rgba(255,255,255,0.74)] p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--ink-3)]">
          Projects
        </p>
        <div className="mt-3 space-y-2">
          {projects.map((item) => (
            <Link
              key={item.id}
              className={`flex items-center justify-between rounded-2xl px-3 py-3 text-sm transition ${
                project?.id === item.id
                  ? "bg-[var(--surface-1)] text-[var(--ink-1)] shadow-sm"
                  : "text-[var(--ink-2)] hover:bg-[var(--surface-1)] hover:text-[var(--ink-1)]"
              }`}
              href={`/app/project/${item.id}/board`}
            >
              <div className="min-w-0">
                <p className="truncate font-semibold">{item.name}</p>
                <p className="truncate text-xs text-[var(--ink-3)]">{item.description}</p>
              </div>
              <ChevronRight className="size-4 text-[var(--ink-3)]" />
            </Link>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          <Input
            className="h-10"
            onChange={(event) => setProjectName(event.target.value)}
            placeholder="New project"
            value={projectName}
          />
          <Button onClick={handleCreateProject} size="icon" type="button">
            <Plus className="size-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="mt-4 min-h-0 flex-1 rounded-[28px] border border-[var(--line-2)] bg-[rgba(255,255,255,0.74)] px-4 py-4">
        {project ? (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--ink-3)]">
                Views
              </p>
              <div className="mt-3 grid gap-2">
                <Link
                  className={`flex items-center gap-3 rounded-2xl px-3 py-3 text-sm ${
                    pathname.endsWith("/board")
                      ? "bg-[var(--surface-1)] text-[var(--ink-1)]"
                      : "text-[var(--ink-2)] hover:bg-[var(--surface-1)]"
                  }`}
                  href={`/app/project/${project.id}/board`}
                >
                  <KanbanSquare className="size-4" />
                  Board
                </Link>
                <Link
                  className={`flex items-center gap-3 rounded-2xl px-3 py-3 text-sm ${
                    pathname.includes("/archive")
                      ? "bg-[var(--surface-1)] text-[var(--ink-1)]"
                      : "text-[var(--ink-2)] hover:bg-[var(--surface-1)]"
                  }`}
                  href={`/app/project/${project.id}/archive`}
                >
                  <Archive className="size-4" />
                  Archive
                </Link>
              </div>
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--ink-3)]">
                  Folders & notes
                </p>
                <div className="flex items-center gap-1">
                  <Button onClick={handleCreateFolder} size="icon" type="button" variant="ghost">
                    <FolderPlus className="size-4" />
                  </Button>
                  <Button
                    onClick={() => void handleCreateDocument(null)}
                    size="icon"
                    type="button"
                    variant="ghost"
                  >
                    <FilePlus2 className="size-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                {folders.map((folder) => (
                  <div key={folder.id}>
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-sm font-semibold text-[var(--ink-1)]">{folder.name}</p>
                      <Button
                        onClick={() => void handleCreateDocument(folder)}
                        size="icon"
                        type="button"
                        variant="ghost"
                      >
                        <Plus className="size-4" />
                      </Button>
                    </div>
                    <div className="space-y-1">
                      {(groupedDocuments.get(folder.id) ?? []).map((document) => (
                        <Link
                          key={document.id}
                          className={`block rounded-2xl px-3 py-2.5 text-sm ${
                            pathname.endsWith(`/doc/${document.id}`)
                              ? "bg-[var(--surface-1)] text-[var(--ink-1)]"
                              : "text-[var(--ink-2)] hover:bg-[var(--surface-1)]"
                          }`}
                          href={`/app/project/${project.id}/doc/${document.id}`}
                        >
                          <p className="truncate font-medium">{document.title}</p>
                          <p className="truncate text-xs text-[var(--ink-3)]">
                            {document.excerpt || "Empty note"}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}

                {(groupedDocuments.get(null) ?? []).length > 0 ? (
                  <div>
                    <p className="mb-2 text-sm font-semibold text-[var(--ink-1)]">Unfiled</p>
                    <div className="space-y-1">
                      {(groupedDocuments.get(null) ?? []).map((document) => (
                        <Link
                          key={document.id}
                          className={`block rounded-2xl px-3 py-2.5 text-sm ${
                            pathname.endsWith(`/doc/${document.id}`)
                              ? "bg-[var(--surface-1)] text-[var(--ink-1)]"
                              : "text-[var(--ink-2)] hover:bg-[var(--surface-1)]"
                          }`}
                          href={`/app/project/${project.id}/doc/${document.id}`}
                        >
                          <p className="truncate font-medium">{document.title}</p>
                          <p className="truncate text-xs text-[var(--ink-3)]">
                            {document.excerpt || "Empty note"}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-[24px] bg-[var(--surface-1)] px-4 py-5 text-sm text-[var(--ink-2)]">
            Create or select a project to start working.
          </div>
        )}
      </ScrollArea>

      <div className="mt-4 rounded-[28px] border border-[var(--line-2)] bg-[rgba(255,255,255,0.74)] p-4">
        <Link
          className="mb-3 flex items-center gap-3 rounded-2xl px-3 py-3 text-sm text-[var(--ink-2)] transition hover:bg-[var(--surface-1)] hover:text-[var(--ink-1)]"
          href="/app/settings"
        >
          <Settings className="size-4" />
          Settings & invites
        </Link>
        <div className="flex items-center justify-between rounded-2xl bg-[var(--surface-1)] px-3 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[var(--ink-1)]">
              {user?.displayName || user?.email}
            </p>
            <p className="truncate text-xs uppercase tracking-[0.18em] text-[var(--ink-3)]">
              {membership?.role ?? "member"}
            </p>
          </div>
          <Button onClick={() => void logOut()} size="icon" type="button" variant="ghost">
            <LogOut className="size-4" />
          </Button>
        </div>
      </div>
    </aside>
  );
}
