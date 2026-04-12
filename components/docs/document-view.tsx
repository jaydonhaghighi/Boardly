"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { useParams } from "next/navigation";
import { Link2, RefreshCw } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useProject } from "@/components/providers/project-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { CollaborativeEditor } from "@/components/docs/collaborative-editor";
import { AvatarStack } from "@/components/ui/avatar-stack";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  archiveDocument,
  clearDocumentPresence,
  subscribeToDocumentPresence,
  updateDocumentMeta,
  updateDocumentPresence,
} from "@/lib/firestore/documents";
import type { DocumentPresence } from "@/lib/types";
import { formatRelativeLabel, toPlainTextExcerpt } from "@/lib/utils";

export function DocumentView() {
  const params = useParams<{ docId: string }>();
  const { user } = useAuth();
  const { membership } = useWorkspace();
  const { project, folders, documents, cards } = useProject();
  const document = documents.find((item) => item.id === params.docId) ?? null;

  if (!membership || !project || !document || !user) {
    return null;
  }

  return (
    <DocumentViewInner
      cards={cards}
      document={document}
      folders={folders}
      key={document.id}
      membership={membership}
      projectId={project.id}
      user={user}
    />
  );
}

function DocumentViewInner({
  document,
  folders,
  cards,
  membership,
  projectId,
  user,
}: {
  document: NonNullable<ReturnType<typeof useProject>["documents"][number]>;
  folders: ReturnType<typeof useProject>["folders"];
  cards: ReturnType<typeof useProject>["cards"];
  membership: NonNullable<ReturnType<typeof useWorkspace>["membership"]>;
  projectId: string;
  user: NonNullable<ReturnType<typeof useAuth>["user"]>;
}) {
  const [title, setTitle] = useState(document.title);
  const [excerpt, setExcerpt] = useState(document.excerpt);
  const [presence, setPresence] = useState<DocumentPresence[]>([]);

  const syncPresence = useEffectEvent(async () => {
    await updateDocumentPresence({
      workspaceId: membership.workspaceId,
      projectId,
      documentId: document.id,
      userId: user.uid,
      displayName: user.displayName ?? user.email ?? "Boardly member",
      photoURL: user.photoURL ?? null,
    });
  });

  useEffect(() => {
    void syncPresence();
    const heartbeat = setInterval(() => {
      void syncPresence();
    }, 15_000);

    const unsubscribe = subscribeToDocumentPresence({
      workspaceId: membership.workspaceId,
      projectId,
      documentId: document.id,
      onChange: setPresence,
    });

    const handlePageHide = () => {
      void clearDocumentPresence({
        workspaceId: membership.workspaceId,
        projectId,
        documentId: document.id,
        userId: user.uid,
      });
    };

    window.addEventListener("pagehide", handlePageHide);

    return () => {
      clearInterval(heartbeat);
      unsubscribe();
      window.removeEventListener("pagehide", handlePageHide);
      void clearDocumentPresence({
        workspaceId: membership.workspaceId,
        projectId,
        documentId: document.id,
        userId: user.uid,
      });
    };
  }, [document.id, membership.workspaceId, projectId, user]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (excerpt === document.excerpt) {
        return;
      }

      void updateDocumentMeta({
        workspaceId: membership.workspaceId,
        projectId,
        documentId: document.id,
        updatedBy: user.uid,
        patch: {
          excerpt: toPlainTextExcerpt(excerpt, 180),
        },
      });
    }, 800);

    return () => clearTimeout(timeout);
  }, [document.excerpt, document.id, excerpt, membership.workspaceId, projectId, user.uid]);

  const linkedCards = cards.filter((card) => card.linkedDocumentIds.includes(document.id));

  return (
    <div className="flex h-full min-h-[80vh] flex-col gap-5">
      <div className="rounded-[30px] border border-[var(--line-1)] bg-[rgba(255,255,255,0.78)] p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex-1 space-y-4">
            <Input
              className="h-auto border-none bg-transparent px-0 text-4xl font-semibold tracking-tight shadow-none focus:ring-0 sm:text-5xl"
              onBlur={() =>
                void updateDocumentMeta({
                  workspaceId: membership.workspaceId,
                  projectId,
                  documentId: document.id,
                  updatedBy: user.uid,
                  patch: {
                    title: title.trim() || "Untitled note",
                  },
                })
              }
              onChange={(event) => setTitle(event.target.value)}
              value={title}
            />
            <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--ink-3)]">
              <span>Updated {formatRelativeLabel(document.updatedAt)}</span>
              {presence.length > 0 ? (
                <>
                  <span>•</span>
                  <AvatarStack people={presence} />
                </>
              ) : null}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:w-[340px]">
            <Select
              onValueChange={(value) =>
                void updateDocumentMeta({
                  workspaceId: membership.workspaceId,
                  projectId,
                  documentId: document.id,
                  updatedBy: user.uid,
                  patch: {
                    folderId: value === "__unfiled" ? null : value,
                  },
                })
              }
              options={[
                { label: "Unfiled", value: "__unfiled" },
                ...folders.map((folder) => ({ label: folder.name, value: folder.id })),
              ]}
              value={document.folderId ?? "__unfiled"}
            />
            <Button
              onClick={() =>
                void archiveDocument({
                  workspaceId: membership.workspaceId,
                  projectId,
                  documentId: document.id,
                  archived: true,
                })
              }
              type="button"
              variant="secondary"
            >
              Archive note
            </Button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {linkedCards.length > 0 ? (
            linkedCards.map((card) => <Badge key={card.id}>{card.title}</Badge>)
          ) : (
            <Badge className="bg-[rgba(201,127,61,0.12)] text-[var(--accent-1)]">
              No linked cards yet
            </Badge>
          )}
        </div>
      </div>

      <div className="grid min-h-0 flex-1 gap-5 xl:grid-cols-[1fr_300px]">
        <div className="rounded-[30px] border border-[var(--line-1)] bg-[rgba(255,255,255,0.78)] p-6">
          <CollaborativeEditor
            documentId={document.id}
            onTextChange={setExcerpt}
            projectId={projectId}
            workspaceId={membership.workspaceId}
          />
        </div>

        <aside className="space-y-5">
          <div className="rounded-[28px] border border-[var(--line-1)] bg-[rgba(255,255,255,0.78)] p-5">
            <div className="flex items-center gap-2">
              <RefreshCw className="size-4 text-[var(--accent-2)]" />
              <p className="text-sm font-semibold text-[var(--ink-1)]">Presence</p>
            </div>
            <p className="mt-2 text-sm leading-7 text-[var(--ink-2)]">
              Live viewers are tracked with lightweight presence pings instead of comments or cursors.
            </p>
            <div className="mt-4">
              {presence.length > 0 ? (
                <AvatarStack people={presence} />
              ) : (
                <p className="text-sm text-[var(--ink-3)]">Just you for now.</p>
              )}
            </div>
          </div>

          <div className="rounded-[28px] border border-[var(--line-1)] bg-[rgba(255,255,255,0.78)] p-5">
            <div className="flex items-center gap-2">
              <Link2 className="size-4 text-[var(--accent-2)]" />
              <p className="text-sm font-semibold text-[var(--ink-1)]">Backlinks</p>
            </div>
            <div className="mt-4 space-y-3">
              {linkedCards.length === 0 ? (
                <p className="text-sm text-[var(--ink-3)]">
                  Link this note from a board card to keep task context close.
                </p>
              ) : (
                linkedCards.map((card) => (
                  <div key={card.id} className="rounded-[22px] bg-[var(--surface-1)] px-4 py-4">
                    <p className="font-semibold text-[var(--ink-1)]">{card.title}</p>
                    <p className="mt-1 text-sm leading-6 text-[var(--ink-2)]">
                      {card.description || "Open the board for full task details."}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
