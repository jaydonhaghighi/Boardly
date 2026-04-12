import { describe, expect, it } from "vitest";
import { buildProjectSearchResults } from "@/lib/search/project-search";

describe("buildProjectSearchResults", () => {
  it("returns fuzzy matches across notes and cards", () => {
    const results = buildProjectSearchResults({
      projectId: "project-1",
      query: "launc",
      documents: [
        {
          id: "doc-1",
          workspaceId: "workspace-1",
          projectId: "project-1",
          folderId: null,
          title: "Launch checklist",
          excerpt: "Everything we need before the release.",
          linkedCardIds: [],
          createdBy: "user-1",
          updatedBy: "user-1",
          createdAt: "2026-04-11T00:00:00.000Z",
          updatedAt: "2026-04-11T00:00:00.000Z",
          archivedAt: null,
        },
      ],
      cards: [
        {
          id: "card-1",
          workspaceId: "workspace-1",
          projectId: "project-1",
          boardId: "board-1",
          columnId: "column-1",
          title: "Ship launch page",
          description: "Finalize hero copy and release notes.",
          labels: ["launch"],
          assigneeId: null,
          dueDate: null,
          linkedDocumentIds: [],
          position: 0,
          createdBy: "user-1",
          updatedBy: "user-1",
          createdAt: "2026-04-11T00:00:00.000Z",
          updatedAt: "2026-04-11T00:00:00.000Z",
          archivedAt: null,
        },
      ],
    });

    expect(results).toHaveLength(2);
    expect(results[0]?.title.toLowerCase()).toContain("launch");
  });
});
