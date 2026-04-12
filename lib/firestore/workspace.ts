"use client";

import { doc, getDoc, setDoc, writeBatch } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/client";
import {
  boardDocRef,
  boardsCollection,
  columnDocRef,
  columnsCollection,
  inviteDocRef,
  membershipDocRef,
  projectDocRef,
  projectsCollection,
  workspaceDocRef,
} from "@/lib/firestore/references";
import type { Board, Column, Invite, Project, WorkspaceRole } from "@/lib/types";
import { normalizeEmail, nowIso } from "@/lib/utils";

export async function createProject(options: {
  workspaceId: string;
  createdBy: string;
  name: string;
  description: string;
}) {
  const now = nowIso();
  const projectId = doc(projectsCollection(options.workspaceId)).id;
  const boardId = doc(boardsCollection(options.workspaceId, projectId)).id;

  const project: Project = {
    id: projectId,
    workspaceId: options.workspaceId,
    boardId,
    name: options.name,
    description: options.description,
    createdBy: options.createdBy,
    createdAt: now,
    updatedAt: now,
    archivedAt: null,
    accentColor: "#4d7c6b",
  };

  const board: Board = {
    id: boardId,
    workspaceId: options.workspaceId,
    projectId,
    name: "Main board",
    createdAt: now,
    updatedAt: now,
  };

  const columns: Column[] = ["To Do", "In Progress", "Done"].map((title, index) => ({
    id: doc(columnsCollection(options.workspaceId, projectId, boardId)).id,
    workspaceId: options.workspaceId,
    projectId,
    boardId,
    title,
    position: index,
    createdAt: now,
    updatedAt: now,
    archivedAt: null,
  }));

  const batch = writeBatch(getFirebaseDb());
  batch.set(projectDocRef(options.workspaceId, projectId), project);
  batch.set(boardDocRef(options.workspaceId, projectId, boardId), board);
  columns.forEach((column) => {
    batch.set(columnDocRef(options.workspaceId, projectId, boardId, column.id), column);
  });
  batch.set(workspaceDocRef(options.workspaceId), { updatedAt: now }, { merge: true });
  await batch.commit();

  return project;
}

export async function inviteWorkspaceMember(options: {
  workspaceId: string;
  email: string;
  invitedBy: string;
  role?: WorkspaceRole;
}) {
  const emailLower = normalizeEmail(options.email);
  const now = nowIso();
  const invite: Invite = {
    id: emailLower,
    workspaceId: options.workspaceId,
    emailLower,
    invitedBy: options.invitedBy,
    role: options.role ?? "member",
    status: "pending",
    createdAt: now,
    acceptedAt: null,
  };

  await setDoc(inviteDocRef(options.workspaceId, emailLower), invite, { merge: true });
  return invite;
}

export async function updateWorkspaceMemberRole(options: {
  workspaceId: string;
  userId: string;
  role: WorkspaceRole;
}) {
  const membershipSnapshot = await getDoc(
    membershipDocRef(options.workspaceId, options.userId),
  );

  if (!membershipSnapshot.exists()) {
    throw new Error("Membership not found.");
  }

  await setDoc(
    membershipDocRef(options.workspaceId, options.userId),
    {
      role: options.role,
      joinedAt: nowIso(),
    },
    { merge: true },
  );
}
