"use client";

import { ArchiveRestore } from "lucide-react";
import { useProject } from "@/components/providers/project-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { Button } from "@/components/ui/button";
import { archiveCard } from "@/lib/firestore/board";
import { archiveDocument } from "@/lib/firestore/documents";

export function ArchiveView() {
  const { membership } = useWorkspace();
  const { project, board, documents, cards } = useProject();

  if (!membership || !project || !board) {
    return null;
  }

  const archivedDocuments = documents.filter((document) => Boolean(document.archivedAt));
  const archivedCards = cards.filter((card) => Boolean(card.archivedAt));

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="rounded-[30px] border border-[var(--line-1)] bg-[rgba(255,255,255,0.78)] p-6">
        <h1 className="font-display text-4xl text-[var(--ink-1)]">Archived notes</h1>
        <div className="mt-5 space-y-3">
          {archivedDocuments.length === 0 ? (
            <div className="rounded-[24px] bg-[var(--surface-1)] px-4 py-4 text-sm text-[var(--ink-2)]">
              No archived notes yet.
            </div>
          ) : (
            archivedDocuments.map((document) => (
              <div
                key={document.id}
                className="flex items-center justify-between rounded-[24px] bg-[var(--surface-1)] px-4 py-4"
              >
                <div>
                  <p className="font-semibold text-[var(--ink-1)]">{document.title}</p>
                  <p className="text-sm text-[var(--ink-3)]">{document.excerpt}</p>
                </div>
                <Button
                  onClick={() =>
                    void archiveDocument({
                      workspaceId: membership.workspaceId,
                      projectId: project.id,
                      documentId: document.id,
                      archived: false,
                    })
                  }
                  type="button"
                  variant="secondary"
                >
                  <ArchiveRestore className="size-4" />
                  Restore
                </Button>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="rounded-[30px] border border-[var(--line-1)] bg-[rgba(255,255,255,0.78)] p-6">
        <h2 className="font-display text-4xl text-[var(--ink-1)]">Archived cards</h2>
        <div className="mt-5 space-y-3">
          {archivedCards.length === 0 ? (
            <div className="rounded-[24px] bg-[var(--surface-1)] px-4 py-4 text-sm text-[var(--ink-2)]">
              No archived cards yet.
            </div>
          ) : (
            archivedCards.map((card) => (
              <div
                key={card.id}
                className="flex items-center justify-between rounded-[24px] bg-[var(--surface-1)] px-4 py-4"
              >
                <div>
                  <p className="font-semibold text-[var(--ink-1)]">{card.title}</p>
                  <p className="text-sm text-[var(--ink-3)]">{card.description}</p>
                </div>
                <Button
                  onClick={() =>
                    void archiveCard({
                      workspaceId: membership.workspaceId,
                      projectId: project.id,
                      boardId: board.id,
                      cardId: card.id,
                      archived: false,
                    })
                  }
                  type="button"
                  variant="secondary"
                >
                  <ArchiveRestore className="size-4" />
                  Restore
                </Button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
