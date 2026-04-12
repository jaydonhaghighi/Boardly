"use client";

import { useState } from "react";
import { Calendar, Link2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import type { CardRecord, DocumentRecord, WorkspaceMember } from "@/lib/types";
import { formatDateLabel } from "@/lib/utils";

export function CardDialog({
  open,
  onOpenChange,
  card,
  documents,
  members,
  onSave,
  onArchive,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  card: CardRecord | null;
  documents: DocumentRecord[];
  members: WorkspaceMember[];
  onSave: (patch: Partial<CardRecord>) => Promise<void>;
  onArchive: () => Promise<void>;
}) {
  if (!card) {
    return null;
  }

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent>
        <CardDialogBody
          card={card}
          documents={documents}
          key={card.id}
          members={members}
          onArchive={onArchive}
          onSave={onSave}
        />
      </DialogContent>
    </Dialog>
  );
}

function CardDialogBody({
  card,
  documents,
  members,
  onSave,
  onArchive,
}: {
  card: CardRecord;
  documents: DocumentRecord[];
  members: WorkspaceMember[];
  onSave: (patch: Partial<CardRecord>) => Promise<void>;
  onArchive: () => Promise<void>;
}) {
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description);
  const [assigneeId, setAssigneeId] = useState(card.assigneeId ?? "__none");
  const [dueDate, setDueDate] = useState(card.dueDate ?? "");
  const [labels, setLabels] = useState(card.labels.join(", "));
  const [linkedDocumentIds, setLinkedDocumentIds] = useState<string[]>(card.linkedDocumentIds);

  return (
    <>
        <DialogTitle className="font-display text-3xl text-[var(--ink-1)]">
          Card details
        </DialogTitle>
        <DialogDescription className="mt-2 text-sm leading-7 text-[var(--ink-2)]">
          Keep the task lightweight: title, context, assignee, due date, labels, and linked notes.
        </DialogDescription>

        <div className="mt-6 space-y-5">
          <Input onChange={(event) => setTitle(event.target.value)} value={title} />
          <Textarea
            onChange={(event) => setDescription(event.target.value)}
            placeholder="What needs to happen?"
            value={description}
          />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--ink-3)]">
                Assignee
              </p>
              <Select
                onValueChange={setAssigneeId}
                options={[
                  { label: "Unassigned", value: "__none" },
                  ...members.map((member) => ({
                    label: member.user?.displayName ?? member.membership.userId,
                    value: member.membership.userId,
                  })),
                ]}
                value={assigneeId}
              />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--ink-3)]">
                Due date
              </p>
              <Input onChange={(event) => setDueDate(event.target.value)} type="date" value={dueDate} />
              <div className="flex items-center gap-2 text-xs text-[var(--ink-3)]">
                <Calendar className="size-3.5" />
                {formatDateLabel(dueDate)}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--ink-3)]">
              Labels
            </p>
            <Input
              onChange={(event) => setLabels(event.target.value)}
              placeholder="design, launch, backend"
              value={labels}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Link2 className="size-4 text-[var(--accent-2)]" />
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--ink-3)]">
                Linked notes
              </p>
            </div>
            <div className="grid gap-2 rounded-[26px] bg-[var(--surface-1)] p-3">
              {documents
                .filter((document) => !document.archivedAt)
                .map((document) => {
                  const checked = linkedDocumentIds.includes(document.id);
                  return (
                    <label
                      key={document.id}
                      className="flex cursor-pointer items-center gap-3 rounded-2xl bg-white px-4 py-3"
                    >
                      <input
                        checked={checked}
                        onChange={(event) => {
                          setLinkedDocumentIds((current) =>
                            event.target.checked
                              ? [...current, document.id]
                              : current.filter((id) => id !== document.id),
                          );
                        }}
                        type="checkbox"
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-[var(--ink-1)]">
                          {document.title}
                        </span>
                        <span className="block truncate text-xs text-[var(--ink-3)]">
                          {document.excerpt || "Open note"}
                        </span>
                      </span>
                    </label>
                  );
                })}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-between">
          <Button onClick={() => void onArchive()} type="button" variant="danger">
            Archive card
          </Button>
          <Button
            onClick={() =>
              void onSave({
                title,
                description,
                assigneeId: assigneeId === "__none" ? null : assigneeId,
                dueDate: dueDate || null,
                labels: labels
                  .split(",")
                  .map((label) => label.trim())
                  .filter(Boolean),
                linkedDocumentIds,
              })
            }
            type="button"
          >
            Save changes
          </Button>
        </div>
    </>
  );
}
