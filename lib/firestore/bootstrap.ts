"use client";

import { FirebaseError } from "firebase/app";
import type { User } from "firebase/auth";
import {
  getDoc,
  getDocs,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/client";
import {
  boardDocRef,
  columnDocRef,
  documentDocRef,
  folderDocRef,
  inviteDocRef,
  invitesForEmailQuery,
  membershipDocRef,
  projectDocRef,
  userDocRef,
  workspaceDocRef,
} from "@/lib/firestore/references";
import type {
  AppUser,
  Board,
  Column,
  DocumentRecord,
  Folder,
  Invite,
  Membership,
  Project,
  Workspace,
} from "@/lib/types";
import { normalizeEmail, nowIso, pickPresenceColor, titleFromEmail } from "@/lib/utils";

interface SeedBundle {
  workspace: Workspace;
  membership: Membership;
  project: Project;
  board: Board;
  folder: Folder;
  document: DocumentRecord;
  columns: Column[];
}

export function buildDefaultWorkspaceBundle(user: Pick<User, "uid" | "email" | "displayName">) {
  const now = nowIso();
  const workspaceId = crypto.randomUUID();
  const projectId = crypto.randomUUID();
  const boardId = crypto.randomUUID();
  const folderId = crypto.randomUUID();
  const documentId = crypto.randomUUID();

  const workspace: Workspace = {
    id: workspaceId,
    name: titleFromEmail(user.email),
    createdBy: user.uid,
    createdAt: now,
    updatedAt: now,
    archivedState: "active",
  };

  const membership: Membership = {
    id: user.uid,
    workspaceId,
    userId: user.uid,
    role: "owner",
    createdAt: now,
    joinedAt: now,
  };

  const project: Project = {
    id: projectId,
    workspaceId,
    boardId,
    name: "Launch planning",
    description: "Keep your first notes, linked tasks, and board in one place.",
    createdBy: user.uid,
    createdAt: now,
    updatedAt: now,
    archivedAt: null,
    accentColor: "#c97f3d",
  };

  const board: Board = {
    id: boardId,
    workspaceId,
    projectId,
    name: "Main board",
    createdAt: now,
    updatedAt: now,
  };

  const folder: Folder = {
    id: folderId,
    workspaceId,
    projectId,
    name: "Planning",
    createdBy: user.uid,
    createdAt: now,
    updatedAt: now,
    archivedAt: null,
  };

  const document: DocumentRecord = {
    id: documentId,
    workspaceId,
    projectId,
    folderId,
    title: "Welcome to Boardly",
    excerpt:
      "Use this note to sketch out the work, then connect it to cards on the board when it becomes actionable.",
    linkedCardIds: [],
    createdBy: user.uid,
    updatedBy: user.uid,
    createdAt: now,
    updatedAt: now,
    archivedAt: null,
  };

  const columns: Column[] = ["To Do", "In Progress", "Done"].map((title, index) => ({
    id: crypto.randomUUID(),
    workspaceId,
    projectId,
    boardId,
    title,
    position: index,
    createdAt: now,
    updatedAt: now,
    archivedAt: null,
  }));

  return {
    workspace,
    membership,
    project,
    board,
    folder,
    document,
    columns,
  } satisfies SeedBundle;
}

function isPermissionDeniedError(error: unknown) {
  return error instanceof FirebaseError && error.code === "permission-denied";
}

async function upsertUser(user: User) {
  const now = nowIso();
  const payload: AppUser = {
    id: user.uid,
    email: user.email ?? "",
    emailLower: normalizeEmail(user.email ?? ""),
    displayName: user.displayName ?? "Boardly member",
    photoURL: user.photoURL ?? null,
    defaultWorkspaceId: null,
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(userDocRef(user.uid), payload, { merge: true });
}

export async function ensureBoardlyBootstrap(user: User) {
  await upsertUser(user);

  const currentUserSnapshot = await getDoc(userDocRef(user.uid));
  const currentUser = currentUserSnapshot.exists()
    ? (currentUserSnapshot.data() as AppUser)
    : null;

  if (currentUser?.defaultWorkspaceId) {
    const membershipSnapshot = await getDoc(
      membershipDocRef(currentUser.defaultWorkspaceId, user.uid),
    );

    if (membershipSnapshot.exists()) {
      return {
        createdWorkspace: false,
        claimedInvites: 0,
        workspaceId: currentUser.defaultWorkspaceId,
      };
    }
  }

  const emailLower = normalizeEmail(user.email ?? "");
  if (emailLower) {
    let pendingInvites: Invite[] = [];

    try {
      const invitesSnapshot = await getDocs(invitesForEmailQuery(emailLower));
      pendingInvites = invitesSnapshot.docs
        .map((snapshot) => snapshot.data() as Invite)
        .filter((invite) => invite.status === "pending");
    } catch (error) {
      if (!isPermissionDeniedError(error)) {
        throw error;
      }

      console.warn(
        "Skipping pending invite lookup because Firestore denied the cross-workspace invite query.",
        error,
      );
    }

    if (pendingInvites.length > 0) {
      const batch = writeBatch(getFirebaseDb());
      const now = nowIso();

      pendingInvites.forEach((invite) => {
        const membership: Membership = {
          id: user.uid,
          workspaceId: invite.workspaceId,
          userId: user.uid,
          role: invite.role,
          createdAt: now,
          joinedAt: now,
        };

        batch.set(membershipDocRef(invite.workspaceId, user.uid), membership, {
          merge: true,
        });
        batch.set(
          inviteDocRef(invite.workspaceId, invite.id),
          {
            status: "accepted",
            acceptedAt: now,
          },
          { merge: true },
        );
      });

      batch.set(
        userDocRef(user.uid),
        {
          defaultWorkspaceId: pendingInvites[0]?.workspaceId ?? null,
          updatedAt: now,
        },
        { merge: true },
      );

      await batch.commit();
      return { createdWorkspace: false, claimedInvites: pendingInvites.length };
    }
  }

  const bundle = buildDefaultWorkspaceBundle(user);
  const batch = writeBatch(getFirebaseDb());

  batch.set(workspaceDocRef(bundle.workspace.id), bundle.workspace);
  batch.set(membershipDocRef(bundle.workspace.id, user.uid), bundle.membership);
  batch.set(projectDocRef(bundle.workspace.id, bundle.project.id), bundle.project);
  batch.set(boardDocRef(bundle.workspace.id, bundle.project.id, bundle.board.id), bundle.board);
  batch.set(folderDocRef(bundle.workspace.id, bundle.project.id, bundle.folder.id), bundle.folder);
  batch.set(
    documentDocRef(bundle.workspace.id, bundle.project.id, bundle.document.id),
    bundle.document,
  );

  bundle.columns.forEach((column) => {
    batch.set(
      columnDocRef(bundle.workspace.id, bundle.project.id, bundle.board.id, column.id),
      column,
    );
  });

  batch.set(
    userDocRef(user.uid),
    {
      defaultWorkspaceId: bundle.workspace.id,
      updatedAt: nowIso(),
      profileColor: pickPresenceColor(user.uid),
    },
    { merge: true },
  );

  await batch.commit();

  return {
    createdWorkspace: true,
    claimedInvites: 0,
    workspaceId: bundle.workspace.id,
    projectId: bundle.project.id,
  };
}
