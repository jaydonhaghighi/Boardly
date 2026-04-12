"use client";

import { doc, setDoc, writeBatch } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/client";
import {
  cardDocRef,
  cardsCollection,
  columnDocRef,
  columnsCollection,
} from "@/lib/firestore/references";
import type { CardRecord, Column } from "@/lib/types";
import { nowIso } from "@/lib/utils";

export async function createColumn(options: {
  workspaceId: string;
  projectId: string;
  boardId: string;
  title: string;
}) {
  const now = nowIso();
  const columnId = doc(
    columnsCollection(options.workspaceId, options.projectId, options.boardId),
  ).id;

  const column: Column = {
    id: columnId,
    workspaceId: options.workspaceId,
    projectId: options.projectId,
    boardId: options.boardId,
    title: options.title,
    position: Date.now(),
    createdAt: now,
    updatedAt: now,
    archivedAt: null,
  };

  await setDoc(
    columnDocRef(options.workspaceId, options.projectId, options.boardId, columnId),
    column,
  );
  return column;
}

export async function updateColumn(options: {
  workspaceId: string;
  projectId: string;
  boardId: string;
  columnId: string;
  title?: string;
  position?: number;
}) {
  await setDoc(
    columnDocRef(options.workspaceId, options.projectId, options.boardId, options.columnId),
    {
      ...(options.title ? { title: options.title } : {}),
      ...(typeof options.position === "number" ? { position: options.position } : {}),
      updatedAt: nowIso(),
    },
    { merge: true },
  );
}

export async function createCard(options: {
  workspaceId: string;
  projectId: string;
  boardId: string;
  columnId: string;
  createdBy: string;
  title?: string;
}) {
  const now = nowIso();
  const cardId = doc(cardsCollection(options.workspaceId, options.projectId, options.boardId)).id;
  const card: CardRecord = {
    id: cardId,
    workspaceId: options.workspaceId,
    projectId: options.projectId,
    boardId: options.boardId,
    columnId: options.columnId,
    title: options.title ?? "Untitled task",
    description: "",
    labels: [],
    assigneeId: null,
    dueDate: null,
    linkedDocumentIds: [],
    position: Date.now(),
    createdBy: options.createdBy,
    updatedBy: options.createdBy,
    createdAt: now,
    updatedAt: now,
    archivedAt: null,
  };

  await setDoc(
    cardDocRef(options.workspaceId, options.projectId, options.boardId, cardId),
    card,
  );
  return card;
}

export async function updateCard(options: {
  workspaceId: string;
  projectId: string;
  boardId: string;
  cardId: string;
  updatedBy: string;
  patch: Partial<
    Pick<
      CardRecord,
      | "title"
      | "description"
      | "labels"
      | "assigneeId"
      | "dueDate"
      | "linkedDocumentIds"
      | "columnId"
      | "position"
    >
  >;
}) {
  await setDoc(
    cardDocRef(options.workspaceId, options.projectId, options.boardId, options.cardId),
    {
      ...options.patch,
      updatedBy: options.updatedBy,
      updatedAt: nowIso(),
    },
    { merge: true },
  );
}

export async function archiveCard(options: {
  workspaceId: string;
  projectId: string;
  boardId: string;
  cardId: string;
  archived: boolean;
}) {
  await setDoc(
    cardDocRef(options.workspaceId, options.projectId, options.boardId, options.cardId),
    {
      archivedAt: options.archived ? nowIso() : null,
      updatedAt: nowIso(),
    },
    { merge: true },
  );
}

export async function persistCardOrder(options: {
  workspaceId: string;
  projectId: string;
  boardId: string;
  cardUpdates: Array<{ id: string; columnId: string; position: number }>;
  updatedBy: string;
}) {
  const batch = writeBatch(getFirebaseDb());
  const now = nowIso();

  options.cardUpdates.forEach((update) => {
    batch.set(
      cardDocRef(options.workspaceId, options.projectId, options.boardId, update.id),
      {
        columnId: update.columnId,
        position: update.position,
        updatedBy: options.updatedBy,
        updatedAt: now,
      },
      { merge: true },
    );
  });

  await batch.commit();
}

export async function persistColumnOrder(options: {
  workspaceId: string;
  projectId: string;
  boardId: string;
  columnUpdates: Array<{ id: string; position: number }>;
}) {
  const batch = writeBatch(getFirebaseDb());
  const now = nowIso();

  options.columnUpdates.forEach((update) => {
    batch.set(
      columnDocRef(options.workspaceId, options.projectId, options.boardId, update.id),
      {
        position: update.position,
        updatedAt: now,
      },
      { merge: true },
    );
  });

  await batch.commit();
}
