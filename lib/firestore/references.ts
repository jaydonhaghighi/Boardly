"use client";

import {
  collection,
  collectionGroup,
  doc,
  query,
  where,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/client";

export function usersCollection() {
  return collection(getFirebaseDb(), "users");
}

export function userDocRef(userId: string) {
  return doc(usersCollection(), userId);
}

export function workspacesCollection() {
  return collection(getFirebaseDb(), "workspaces");
}

export function workspaceDocRef(workspaceId: string) {
  return doc(workspacesCollection(), workspaceId);
}

export function membershipsCollection(workspaceId: string) {
  return collection(workspaceDocRef(workspaceId), "memberships");
}

export function membershipDocRef(workspaceId: string, userId: string) {
  return doc(membershipsCollection(workspaceId), userId);
}

export function membershipsForUserQuery(userId: string) {
  return query(collectionGroup(getFirebaseDb(), "memberships"), where("userId", "==", userId));
}

export function invitesCollection(workspaceId: string) {
  return collection(workspaceDocRef(workspaceId), "invites");
}

export function inviteDocRef(workspaceId: string, inviteId: string) {
  return doc(invitesCollection(workspaceId), inviteId);
}

export function invitesForEmailQuery(emailLower: string) {
  return query(collectionGroup(getFirebaseDb(), "invites"), where("emailLower", "==", emailLower));
}

export function projectsCollection(workspaceId: string) {
  return collection(workspaceDocRef(workspaceId), "projects");
}

export function projectDocRef(workspaceId: string, projectId: string) {
  return doc(projectsCollection(workspaceId), projectId);
}

export function foldersCollection(workspaceId: string, projectId: string) {
  return collection(projectDocRef(workspaceId, projectId), "folders");
}

export function folderDocRef(workspaceId: string, projectId: string, folderId: string) {
  return doc(foldersCollection(workspaceId, projectId), folderId);
}

export function documentsCollection(workspaceId: string, projectId: string) {
  return collection(projectDocRef(workspaceId, projectId), "documents");
}

export function documentDocRef(
  workspaceId: string,
  projectId: string,
  documentId: string,
) {
  return doc(documentsCollection(workspaceId, projectId), documentId);
}

export function documentUpdatesCollection(
  workspaceId: string,
  projectId: string,
  documentId: string,
) {
  return collection(documentDocRef(workspaceId, projectId, documentId), "updates");
}

export function documentPresenceCollection(
  workspaceId: string,
  projectId: string,
  documentId: string,
) {
  return collection(documentDocRef(workspaceId, projectId, documentId), "presence");
}

export function boardsCollection(workspaceId: string, projectId: string) {
  return collection(projectDocRef(workspaceId, projectId), "boards");
}

export function boardDocRef(workspaceId: string, projectId: string, boardId: string) {
  return doc(boardsCollection(workspaceId, projectId), boardId);
}

export function columnsCollection(workspaceId: string, projectId: string, boardId: string) {
  return collection(boardDocRef(workspaceId, projectId, boardId), "columns");
}

export function columnDocRef(
  workspaceId: string,
  projectId: string,
  boardId: string,
  columnId: string,
) {
  return doc(columnsCollection(workspaceId, projectId, boardId), columnId);
}

export function cardsCollection(workspaceId: string, projectId: string, boardId: string) {
  return collection(boardDocRef(workspaceId, projectId, boardId), "cards");
}

export function cardDocRef(
  workspaceId: string,
  projectId: string,
  boardId: string,
  cardId: string,
) {
  return doc(cardsCollection(workspaceId, projectId, boardId), cardId);
}
