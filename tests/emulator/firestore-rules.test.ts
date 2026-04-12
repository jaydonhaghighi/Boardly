import fs from "node:fs/promises";
import path from "node:path";
import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { buildDefaultWorkspaceBundle } from "@/lib/firestore/bootstrap";

const projectId = "demo-boardly";
const host = "127.0.0.1";
const port = 8080;

let testEnv: Awaited<ReturnType<typeof initializeTestEnvironment>>;

describe("firestore rules", () => {
  beforeAll(async () => {
    const rules = await fs.readFile(path.resolve(process.cwd(), "firestore.rules"), "utf8");
    testEnv = await initializeTestEnvironment({
      projectId,
      firestore: {
        host,
        port,
        rules,
      },
    });
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  it("allows first-user bootstrap in a single batch", async () => {
    const uid = "user-1";
    const auth = {
      sub: uid,
      email: "owner@example.com",
    };
    const db = testEnv.authenticatedContext(uid, auth).firestore();
    const bundle = buildDefaultWorkspaceBundle({
      uid,
      email: auth.email,
      displayName: "Owner Example",
    });

    const batch = writeBatch(db);
    batch.set(doc(db, "users", uid), {
      id: uid,
      email: auth.email,
      emailLower: auth.email,
      displayName: "Owner Example",
      photoURL: null,
      defaultWorkspaceId: bundle.workspace.id,
      createdAt: bundle.workspace.createdAt,
      updatedAt: bundle.workspace.updatedAt,
    });
    batch.set(doc(db, "workspaces", bundle.workspace.id), bundle.workspace);
    batch.set(
      doc(db, "workspaces", bundle.workspace.id, "memberships", uid),
      bundle.membership,
    );
    batch.set(
      doc(db, "workspaces", bundle.workspace.id, "projects", bundle.project.id),
      bundle.project,
    );
    batch.set(
      doc(
        db,
        "workspaces",
        bundle.workspace.id,
        "projects",
        bundle.project.id,
        "folders",
        bundle.folder.id,
      ),
      bundle.folder,
    );
    batch.set(
      doc(
        db,
        "workspaces",
        bundle.workspace.id,
        "projects",
        bundle.project.id,
        "documents",
        bundle.document.id,
      ),
      bundle.document,
    );
    batch.set(
      doc(
        db,
        "workspaces",
        bundle.workspace.id,
        "projects",
        bundle.project.id,
        "boards",
        bundle.board.id,
      ),
      bundle.board,
    );

    bundle.columns.forEach((column) => {
      batch.set(
        doc(
          db,
          "workspaces",
          bundle.workspace.id,
          "projects",
          bundle.project.id,
          "boards",
          bundle.board.id,
          "columns",
          column.id,
        ),
        column,
      );
    });

    await assertSucceeds(batch.commit());

    const projectSnapshot = await getDoc(
      doc(db, "workspaces", bundle.workspace.id, "projects", bundle.project.id),
    );
    expect(projectSnapshot.exists()).toBe(true);
  });

  it("rejects creating a project without an existing or same-batch membership", async () => {
    const uid = "user-2";
    const auth = {
      sub: uid,
      email: "member@example.com",
    };

    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "workspaces", "workspace-x"), {
        id: "workspace-x",
        name: "Workspace X",
        createdBy: "someone-else",
        createdAt: "2026-04-11T00:00:00.000Z",
        updatedAt: "2026-04-11T00:00:00.000Z",
        archivedState: "active",
      });
    });

    const db = testEnv.authenticatedContext(uid, auth).firestore();

    await assertFails(
      setDoc(doc(db, "workspaces", "workspace-x", "projects", "project-x"), {
        id: "project-x",
        workspaceId: "workspace-x",
        boardId: "board-x",
        name: "Unauthorized",
        description: "Should fail",
        createdBy: uid,
        createdAt: "2026-04-11T00:00:00.000Z",
        updatedAt: "2026-04-11T00:00:00.000Z",
        archivedAt: null,
        accentColor: "#4d7c6b",
      }),
    );
  });

  it("rejects collection-group membership queries for signed-in users", async () => {
    const uid = "user-3";
    const auth = {
      sub: uid,
      email: "member@example.com",
    };

    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();

      await setDoc(doc(db, "workspaces", "workspace-membership"), {
        id: "workspace-membership",
        name: "Workspace Membership",
        createdBy: uid,
        createdAt: "2026-04-11T00:00:00.000Z",
        updatedAt: "2026-04-11T00:00:00.000Z",
        archivedState: "active",
      });

      await setDoc(doc(db, "workspaces", "workspace-membership", "memberships", uid), {
        id: uid,
        workspaceId: "workspace-membership",
        userId: uid,
        role: "member",
        createdAt: "2026-04-11T00:00:00.000Z",
        joinedAt: "2026-04-11T00:00:00.000Z",
      });
    });

    const db = testEnv.authenticatedContext(uid, auth).firestore();
    const membershipQuery = query(
      collectionGroup(db, "memberships"),
      where("userId", "==", uid),
    );

    await assertFails(getDocs(membershipQuery));
  });

  it("rejects collection-group invite queries even when the email matches", async () => {
    const uid = "user-4";
    const auth = {
      sub: uid,
      email: "invitee@example.com",
    };

    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();

      await setDoc(doc(db, "workspaces", "workspace-invite"), {
        id: "workspace-invite",
        name: "Workspace Invite",
        createdBy: "owner-1",
        createdAt: "2026-04-11T00:00:00.000Z",
        updatedAt: "2026-04-11T00:00:00.000Z",
        archivedState: "active",
      });

      await setDoc(doc(db, "workspaces", "workspace-invite", "invites", auth.email), {
        id: auth.email,
        workspaceId: "workspace-invite",
        emailLower: auth.email,
        invitedBy: "owner-1",
        role: "member",
        status: "pending",
        createdAt: "2026-04-11T00:00:00.000Z",
        acceptedAt: null,
      });
    });

    const db = testEnv.authenticatedContext(uid, auth).firestore();
    const inviteQuery = query(
      collectionGroup(db, "invites"),
      where("emailLower", "==", auth.email),
    );

    await assertFails(getDocs(inviteQuery));
  });

  it("allows reading a direct invite document when the signed-in email matches", async () => {
    const uid = "user-5";
    const auth = {
      sub: uid,
      email: "invitee@example.com",
    };

    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();

      await setDoc(doc(db, "workspaces", "workspace-direct-invite"), {
        id: "workspace-direct-invite",
        name: "Workspace Direct Invite",
        createdBy: "owner-1",
        createdAt: "2026-04-11T00:00:00.000Z",
        updatedAt: "2026-04-11T00:00:00.000Z",
        archivedState: "active",
      });

      await setDoc(
        doc(db, "workspaces", "workspace-direct-invite", "invites", auth.email),
        {
          id: auth.email,
          workspaceId: "workspace-direct-invite",
          emailLower: auth.email,
          invitedBy: "owner-1",
          role: "member",
          status: "pending",
          createdAt: "2026-04-11T00:00:00.000Z",
          acceptedAt: null,
        },
      );
    });

    const db = testEnv.authenticatedContext(uid, auth).firestore();
    const inviteSnapshot = await assertSucceeds(
      getDoc(doc(db, "workspaces", "workspace-direct-invite", "invites", auth.email)),
    );

    expect(inviteSnapshot.exists()).toBe(true);
  });
});
