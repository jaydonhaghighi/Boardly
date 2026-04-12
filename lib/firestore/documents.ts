"use client";

import {
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  type Unsubscribe,
} from "firebase/firestore";
import {
  documentDocRef,
  documentPresenceCollection,
  documentsCollection,
  folderDocRef,
  foldersCollection,
} from "@/lib/firestore/references";
import type { DocumentPresence, DocumentRecord } from "@/lib/types";
import { nowIso, pickPresenceColor } from "@/lib/utils";

export async function createDocument(options: {
  workspaceId: string;
  projectId: string;
  createdBy: string;
  folderId: string | null;
  title?: string;
}) {
  const now = nowIso();
  const documentId = doc(documentsCollection(options.workspaceId, options.projectId)).id;
  const record: DocumentRecord = {
    id: documentId,
    workspaceId: options.workspaceId,
    projectId: options.projectId,
    folderId: options.folderId,
    title: options.title ?? "Untitled note",
    excerpt: "",
    linkedCardIds: [],
    createdBy: options.createdBy,
    updatedBy: options.createdBy,
    createdAt: now,
    updatedAt: now,
    archivedAt: null,
  };

  await setDoc(documentDocRef(options.workspaceId, options.projectId, documentId), record);
  return record;
}

export async function updateDocumentMeta(options: {
  workspaceId: string;
  projectId: string;
  documentId: string;
  updatedBy: string;
  patch: Partial<Pick<DocumentRecord, "title" | "excerpt" | "folderId" | "linkedCardIds">>;
}) {
  await setDoc(
    documentDocRef(options.workspaceId, options.projectId, options.documentId),
    {
      ...options.patch,
      updatedBy: options.updatedBy,
      updatedAt: nowIso(),
    },
    { merge: true },
  );
}

export async function archiveDocument(options: {
  workspaceId: string;
  projectId: string;
  documentId: string;
  archived: boolean;
}) {
  await setDoc(
    documentDocRef(options.workspaceId, options.projectId, options.documentId),
    {
      archivedAt: options.archived ? nowIso() : null,
      updatedAt: nowIso(),
    },
    { merge: true },
  );
}

export async function createFolder(options: {
  workspaceId: string;
  projectId: string;
  createdBy: string;
  name: string;
}) {
  const now = nowIso();
  const folderId = doc(foldersCollection(options.workspaceId, options.projectId)).id;

  await setDoc(folderDocRef(options.workspaceId, options.projectId, folderId), {
    id: folderId,
    workspaceId: options.workspaceId,
    projectId: options.projectId,
    name: options.name,
    createdBy: options.createdBy,
    createdAt: now,
    updatedAt: now,
    archivedAt: null,
  });

  return folderId;
}

export async function updateDocumentPresence(options: {
  workspaceId: string;
  projectId: string;
  documentId: string;
  userId: string;
  displayName: string;
  photoURL: string | null;
}) {
  const presence: DocumentPresence = {
    id: options.userId,
    userId: options.userId,
    displayName: options.displayName,
    photoURL: options.photoURL,
    color: pickPresenceColor(options.userId),
    lastSeenAt: nowIso(),
  };

  await setDoc(
    doc(
      documentPresenceCollection(
        options.workspaceId,
        options.projectId,
        options.documentId,
      ),
      options.userId,
    ),
    presence,
    { merge: true },
  );
}

export async function clearDocumentPresence(options: {
  workspaceId: string;
  projectId: string;
  documentId: string;
  userId: string;
}) {
  await deleteDoc(
    doc(
      documentPresenceCollection(
        options.workspaceId,
        options.projectId,
        options.documentId,
      ),
      options.userId,
    ),
  );
}

export function subscribeToDocumentPresence(options: {
  workspaceId: string;
  projectId: string;
  documentId: string;
  onChange: (presence: DocumentPresence[]) => void;
}): Unsubscribe {
  return onSnapshot(
    documentPresenceCollection(options.workspaceId, options.projectId, options.documentId),
    (snapshot) => {
      const cutoff = Date.now() - 30_000;
      const next = snapshot.docs
        .map((docSnapshot) => docSnapshot.data() as DocumentPresence)
        .filter((presence) => new Date(presence.lastSeenAt).getTime() > cutoff);
      options.onChange(next);
    },
  );
}
