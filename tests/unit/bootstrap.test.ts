import { describe, expect, it } from "vitest";
import { buildDefaultWorkspaceBundle } from "@/lib/firestore/bootstrap";

describe("buildDefaultWorkspaceBundle", () => {
  it("creates a starter workspace with project, board, folder, doc, and columns", () => {
    const bundle = buildDefaultWorkspaceBundle({
      uid: "user_123",
      email: "owner@example.com",
      displayName: "Owner Example",
    });

    expect(bundle.workspace.createdBy).toBe("user_123");
    expect(bundle.project.workspaceId).toBe(bundle.workspace.id);
    expect(bundle.project.boardId).toBe(bundle.board.id);
    expect(bundle.folder.projectId).toBe(bundle.project.id);
    expect(bundle.document.folderId).toBe(bundle.folder.id);
    expect(bundle.columns.map((column) => column.title)).toEqual([
      "To Do",
      "In Progress",
      "Done",
    ]);
  });
});
