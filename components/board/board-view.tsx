"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  closestCorners,
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragOverEvent,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { useProject } from "@/components/providers/project-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { CardDialog } from "@/components/board/card-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  archiveCard,
  createCard,
  createColumn,
  persistCardOrder,
  persistColumnOrder,
  updateCard,
  updateColumn,
} from "@/lib/firestore/board";
import type { CardRecord, Column } from "@/lib/types";
import { cn, formatDateLabel } from "@/lib/utils";

const COLUMN_DROP_ID_PREFIX = "column-drop:";

function getColumnDropId(columnId: string) {
  return `${COLUMN_DROP_ID_PREFIX}${columnId}`;
}

function getOrderedCardsForColumn(cards: CardRecord[], columnId: string) {
  return cards
    .filter((card) => card.columnId === columnId)
    .sort((left, right) => left.position - right.position);
}

function getTargetColumnId(cards: CardRecord[], overId: string | null) {
  if (!overId) {
    return null;
  }

  if (overId.startsWith(COLUMN_DROP_ID_PREFIX)) {
    return overId.slice(COLUMN_DROP_ID_PREFIX.length);
  }

  return cards.find((card) => card.id === overId)?.columnId ?? null;
}

function buildPreviewCards(options: {
  cards: CardRecord[];
  columns: Column[];
  activeId: string;
  overId: string | null;
}) {
  const { cards, columns, activeId, overId } = options;
  const movingCard = cards.find((card) => card.id === activeId);
  if (!movingCard) {
    return cards;
  }

  const targetColumnId = getTargetColumnId(cards, overId);
  if (!targetColumnId) {
    return cards;
  }

  const overCard = cards.find((card) => card.id === overId);
  const cardsByColumn = new Map(
    columns.map((column) => [column.id, getOrderedCardsForColumn(cards, column.id)]),
  );
  const sourceCards = [...(cardsByColumn.get(movingCard.columnId) ?? [])];
  const sourceIndex = sourceCards.findIndex((card) => card.id === movingCard.id);

  if (sourceIndex < 0) {
    return cards;
  }

  const [extractedCard] = sourceCards.splice(sourceIndex, 1);

  if (movingCard.columnId === targetColumnId) {
    const targetCards = sourceCards;
    const insertIndex = overCard
      ? targetCards.findIndex((card) => card.id === overCard.id)
      : targetCards.length;

    targetCards.splice(insertIndex < 0 ? targetCards.length : insertIndex, 0, extractedCard);
    cardsByColumn.set(targetColumnId, targetCards);
  } else {
    cardsByColumn.set(movingCard.columnId, sourceCards);

    const targetCards = [...(cardsByColumn.get(targetColumnId) ?? [])];
    const insertIndex = overCard
      ? targetCards.findIndex((card) => card.id === overCard.id)
      : targetCards.length;

    targetCards.splice(insertIndex < 0 ? targetCards.length : insertIndex, 0, {
      ...extractedCard,
      columnId: targetColumnId,
    });
    cardsByColumn.set(targetColumnId, targetCards);
  }

  const knownColumnIds = new Set(columns.map((column) => column.id));
  const nextCards = columns.flatMap((column) =>
    (cardsByColumn.get(column.id) ?? []).map((card, index) => ({
      ...card,
      columnId: column.id,
      position: index * 1000,
    })),
  );
  const orphanedCards = cards.filter((card) => !knownColumnIds.has(card.columnId));

  return [...nextCards, ...orphanedCards];
}

function haveCardPlacementsChanged(left: CardRecord[], right: CardRecord[]) {
  if (left.length !== right.length) {
    return true;
  }

  const rightById = new Map(
    right.map((card) => [card.id, { columnId: card.columnId, position: card.position }]),
  );

  return left.some((card) => {
    const peer = rightById.get(card.id);
    return !peer || peer.columnId !== card.columnId || peer.position !== card.position;
  });
}

const collisionDetectionStrategy: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);
  if (pointerCollisions.length > 0) {
    const cardCollision = pointerCollisions.find(
      (collision) => !String(collision.id).startsWith(COLUMN_DROP_ID_PREFIX),
    );

    return cardCollision ? [cardCollision] : pointerCollisions;
  }

  return closestCorners(args);
};

function BoardCard({
  card,
  className,
}: {
  card: CardRecord;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "w-full rounded-[24px] border border-[var(--line-1)] bg-white p-4 text-left shadow-[0_18px_36px_rgba(73,52,26,0.08)]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-[var(--ink-1)]">{card.title}</p>
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--ink-2)]">
            {card.description || "Add a little context to this card."}
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {card.labels.slice(0, 2).map((label) => (
          <Badge key={label}>{label}</Badge>
        ))}
        {card.dueDate ? (
          <span className="rounded-full bg-[rgba(201,127,61,0.12)] px-3 py-1 text-xs font-semibold text-[var(--accent-1)]">
            {formatDateLabel(card.dueDate)}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function SortableCard({
  card,
  onOpen,
}: {
  card: CardRecord;
  onOpen: (cardId: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({
      id: card.id,
    });

  return (
    <button
      className={cn(
        "w-full cursor-grab text-left transition-[transform,opacity,box-shadow] duration-200 ease-out active:cursor-grabbing",
        isDragging && "opacity-15",
      )}
      onClick={() => onOpen(card.id)}
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition: transition ?? "transform 200ms ease, opacity 160ms ease",
        touchAction: "none",
        willChange: "transform",
      }}
      type="button"
      {...attributes}
      {...listeners}
    >
      <BoardCard
        card={card}
        className={cn(
          "transition-[transform,box-shadow,border-color,background-color] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_24px_48px_rgba(73,52,26,0.14)]",
          isDragging &&
            "scale-[0.985] border-[rgba(201,127,61,0.24)] bg-[rgba(255,255,255,0.72)] shadow-none",
        )}
      />
    </button>
  );
}

function ColumnDropZone({
  columnId,
  isEmpty,
  isDraggingCard,
  children,
}: {
  columnId: string;
  isEmpty: boolean;
  isDraggingCard: boolean;
  children: ReactNode;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: getColumnDropId(columnId) });

  return (
    <div
      className={cn(
        "flex min-h-[220px] flex-1 flex-col gap-3 rounded-[18px] border border-dashed p-3 transition-[border-color,background-color,box-shadow] duration-200 ease-out",
        isOver && isDraggingCard
          ? "border-[rgba(201,127,61,0.4)] bg-[rgba(201,127,61,0.09)] shadow-[inset_0_0_0_1px_rgba(201,127,61,0.12)]"
          : "border-[rgba(98,76,50,0.09)] bg-[rgba(251,247,239,0.72)]",
      )}
      ref={setNodeRef}
    >
      {children}

      {isEmpty ? (
        <div
          className={cn(
            "flex min-h-[120px] flex-1 items-center justify-center rounded-[14px] border border-dashed px-4 text-center text-sm font-medium transition",
            isOver && isDraggingCard
              ? "border-[rgba(201,127,61,0.38)] bg-[rgba(255,255,255,0.72)] text-[var(--accent-1)]"
              : "border-[rgba(98,76,50,0.1)] bg-[rgba(255,255,255,0.54)] text-[var(--ink-3)]",
          )}
        >
          {isOver && isDraggingCard ? "Release to drop into this column" : "Drag a card here"}
        </div>
      ) : null}

      {!isEmpty && isOver && isDraggingCard ? (
        <div className="rounded-[14px] bg-[rgba(255,255,255,0.76)] px-4 py-3 text-center text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-1)]">
          Release to drop here
        </div>
      ) : null}
    </div>
  );
}

export function BoardView() {
  const { user } = useAuth();
  const { members } = useWorkspace();
  const { project, board, columns, cards, documents } = useProject();
  const [localColumns, setLocalColumns] = useState<Column[]>([]);
  const [localCards, setLocalCards] = useState<CardRecord[]>([]);
  const [activeDragCardId, setActiveDragCardId] = useState<string | null>(null);
  const [cardsBeforeDrag, setCardsBeforeDrag] = useState<CardRecord[] | null>(null);
  const [newColumnTitle, setNewColumnTitle] = useState("");
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  useEffect(() => {
    setLocalColumns(columns);
  }, [columns]);

  useEffect(() => {
    setLocalCards(cards.filter((card) => !card.archivedAt));
  }, [cards]);

  if (!project || !board || !user) {
    return null;
  }

  const activeProject = project;
  const activeBoard = board;
  const activeUser = user;

  function getCardsForColumn(columnId: string) {
    return getOrderedCardsForColumn(localCards, columnId);
  }

  async function saveCardOrder(nextCards: CardRecord[]) {
    setLocalCards(nextCards);

    await persistCardOrder({
      workspaceId: activeProject.workspaceId,
      projectId: activeProject.id,
      boardId: activeBoard.id,
      updatedBy: activeUser.uid,
      cardUpdates: nextCards.map((card) => ({
        id: card.id,
        columnId: card.columnId,
        position: card.position,
      })),
    });
  }

  function resetDragState() {
    setActiveDragCardId(null);
    setCardsBeforeDrag(null);
  }

  function handleDragStart(event: DragStartEvent) {
    const activeId = String(event.active.id);
    if (!localCards.some((card) => card.id === activeId)) {
      return;
    }

    setActiveDragCardId(activeId);
    setCardsBeforeDrag(localCards);
  }

  function handleDragOver(event: DragOverEvent) {
    const overId = event.over ? String(event.over.id) : null;
    if (!overId) {
      return;
    }

    const activeId = String(event.active.id);
    setLocalCards((currentCards) => {
      const nextCards = buildPreviewCards({
        cards: currentCards,
        columns: localColumns,
        activeId,
        overId,
      });

      return haveCardPlacementsChanged(currentCards, nextCards) ? nextCards : currentCards;
    });
  }

  async function handleDragEnd(event: DragEndEvent) {
    const activeId = String(event.active.id);
    const overId = event.over ? String(event.over.id) : null;
    const baselineCards = cardsBeforeDrag ?? localCards;

    if (!overId) {
      if (cardsBeforeDrag) {
        setLocalCards(cardsBeforeDrag);
      }
      resetDragState();
      return;
    }

    const nextCards = buildPreviewCards({
      cards: localCards,
      columns: localColumns,
      activeId,
      overId,
    });

    resetDragState();

    if (!haveCardPlacementsChanged(baselineCards, nextCards)) {
      return;
    }

    try {
      await saveCardOrder(nextCards);
    } catch (error) {
      if (cardsBeforeDrag) {
        setLocalCards(cardsBeforeDrag);
      }
      toast.error(error instanceof Error ? error.message : "Unable to save card order.");
    } finally {
      resetDragState();
    }
  }

  function handleDragCancel() {
    if (cardsBeforeDrag) {
      setLocalCards(cardsBeforeDrag);
    }

    resetDragState();
  }

  const selectedCard = localCards.find((card) => card.id === selectedCardId) ?? null;
  const activeDragCard = localCards.find((card) => card.id === activeDragCardId) ?? null;
  const dragOverlay = (
    <DragOverlay dropAnimation={{ duration: 180, easing: "cubic-bezier(0.2, 0.85, 0.32, 1)" }}>
      {activeDragCard ? (
        <div className="w-[320px] rotate-[1.5deg] cursor-grabbing">
          <BoardCard
            card={activeDragCard}
            className="border-[rgba(201,127,61,0.28)] bg-[rgba(255,255,255,0.96)] shadow-[0_28px_70px_rgba(73,52,26,0.18)]"
          />
        </div>
      ) : null}
    </DragOverlay>
  );

  return (
    <div className="flex h-full min-h-[80vh] flex-col">
      <div className="flex flex-col gap-4 rounded-[24px] border border-[var(--line-1)] bg-[rgba(255,255,255,0.78)] p-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[rgba(201,127,61,0.12)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-1)]">
            <Sparkles className="size-3.5" />
            Main board
          </div>
          <h1 className="font-display text-5xl tracking-tight text-[var(--ink-1)]">
            {project.name}
          </h1>
          <p className="mt-3 max-w-3xl leading-8 text-[var(--ink-2)]">{project.description}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            className="sm:w-60"
            onChange={(event) => setNewColumnTitle(event.target.value)}
            placeholder="Add a column"
            value={newColumnTitle}
          />
          <Button
            onClick={async () => {
              if (!newColumnTitle.trim()) {
                return;
              }

              try {
                await createColumn({
                  workspaceId: project.workspaceId,
                  projectId: project.id,
                  boardId: board.id,
                  title: newColumnTitle,
                });
                setNewColumnTitle("");
              } catch (error) {
                toast.error(
                  error instanceof Error ? error.message : "Unable to create column.",
                );
              }
            }}
            type="button"
          >
            <Plus className="size-4" />
            Add column
          </Button>
        </div>
      </div>

      <div className="board-scrollbar mt-5 flex min-h-0 flex-1 gap-4 overflow-x-auto pb-2">
        <DndContext
          collisionDetection={collisionDetectionStrategy}
          onDragCancel={handleDragCancel}
          onDragEnd={(event) => void handleDragEnd(event)}
          onDragOver={handleDragOver}
          onDragStart={handleDragStart}
          sensors={sensors}
        >
          {localColumns.map((column, columnIndex) => {
            const columnCards = getCardsForColumn(column.id);
            return (
              <div
                key={column.id}
                className="flex min-h-[520px] w-[340px] shrink-0 flex-col rounded-[22px] border border-[var(--line-1)] bg-[rgba(255,255,255,0.74)] p-4"
              >
                <div className="mb-4">
                  <Input
                    className="h-10 border-none bg-[var(--surface-1)] font-semibold text-[var(--ink-1)] shadow-none"
                    onBlur={(event) => {
                      if (event.target.value.trim() === column.title) {
                        return;
                      }
                      void updateColumn({
                        workspaceId: project.workspaceId,
                        projectId: project.id,
                        boardId: board.id,
                        columnId: column.id,
                        title: event.target.value.trim() || column.title,
                      });
                    }}
                    defaultValue={column.title}
                  />
                  <div className="mt-3 flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[var(--ink-3)]">
                    <span>{columnCards.length} cards</span>
                    <div className="flex gap-2">
                      <Button
                        onClick={async () => {
                          if (columnIndex === 0) {
                            return;
                          }
                          const next = [...localColumns];
                          [next[columnIndex - 1], next[columnIndex]] = [
                            next[columnIndex],
                            next[columnIndex - 1],
                          ];
                          setLocalColumns(next);
                          await persistColumnOrder({
                            workspaceId: project.workspaceId,
                            projectId: project.id,
                            boardId: board.id,
                            columnUpdates: next.map((item, index) => ({
                              id: item.id,
                              position: index,
                            })),
                          });
                        }}
                        size="sm"
                        type="button"
                        variant="ghost"
                      >
                        Left
                      </Button>
                      <Button
                        onClick={async () => {
                          if (columnIndex === localColumns.length - 1) {
                            return;
                          }
                          const next = [...localColumns];
                          [next[columnIndex + 1], next[columnIndex]] = [
                            next[columnIndex],
                            next[columnIndex + 1],
                          ];
                          setLocalColumns(next);
                          await persistColumnOrder({
                            workspaceId: project.workspaceId,
                            projectId: project.id,
                            boardId: board.id,
                            columnUpdates: next.map((item, index) => ({
                              id: item.id,
                              position: index,
                            })),
                          });
                        }}
                        size="sm"
                        type="button"
                        variant="ghost"
                      >
                        Right
                      </Button>
                    </div>
                  </div>
                </div>

                <Button
                  className="mb-3 w-full"
                  onClick={async () => {
                    try {
                      const card = await createCard({
                        workspaceId: activeProject.workspaceId,
                        projectId: activeProject.id,
                        boardId: activeBoard.id,
                        columnId: column.id,
                        createdBy: activeUser.uid,
                      });
                      setSelectedCardId(card.id);
                    } catch (error) {
                      toast.error(
                        error instanceof Error ? error.message : "Unable to create card.",
                      );
                    }
                  }}
                  type="button"
                  variant="secondary"
                >
                  <Plus className="size-4" />
                  Add card
                </Button>

                <ColumnDropZone
                  columnId={column.id}
                  isDraggingCard={Boolean(activeDragCardId)}
                  isEmpty={columnCards.length === 0}
                >
                  <SortableContext
                    items={columnCards.map((card) => card.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {columnCards.map((card) => (
                      <SortableCard key={card.id} card={card} onOpen={setSelectedCardId} />
                    ))}
                  </SortableContext>
                </ColumnDropZone>
              </div>
            );
          })}

          {typeof document !== "undefined" ? createPortal(dragOverlay, document.body) : null}
        </DndContext>
      </div>

      <CardDialog
        card={selectedCard}
        documents={documents}
        members={members}
        onArchive={async () => {
          if (!selectedCard) {
            return;
          }

          await archiveCard({
            workspaceId: project.workspaceId,
            projectId: activeProject.id,
            boardId: activeBoard.id,
            cardId: selectedCard.id,
            archived: true,
          });
          setSelectedCardId(null);
        }}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedCardId(null);
          }
        }}
        onSave={async (patch) => {
          if (!selectedCard) {
            return;
          }

          await updateCard({
            workspaceId: project.workspaceId,
            projectId: activeProject.id,
            boardId: activeBoard.id,
            cardId: selectedCard.id,
            updatedBy: activeUser.uid,
            patch,
          });
          setSelectedCardId(null);
        }}
        open={Boolean(selectedCardId)}
      />
    </div>
  );
}
