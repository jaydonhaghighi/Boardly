import Fuse from "fuse.js";
import type { CardRecord, DocumentRecord, SearchResult } from "@/lib/types";
import { toPlainTextExcerpt } from "@/lib/utils";

interface SearchCandidate {
  id: string;
  type: "document" | "card";
  title: string;
  subtitle: string;
  badge: string;
  href: string;
  keywords: string;
}

export function buildProjectSearchResults(options: {
  projectId: string;
  query: string;
  documents: DocumentRecord[];
  cards: CardRecord[];
}) {
  if (!options.query.trim()) {
    return [] satisfies SearchResult[];
  }

  const candidates: SearchCandidate[] = [
    ...options.documents
      .filter((document) => !document.archivedAt)
      .map((document) => ({
        id: document.id,
        type: "document" as const,
        title: document.title,
        subtitle: document.excerpt || "Open the note",
        badge: "Note",
        href: `/app/project/${options.projectId}/doc/${document.id}`,
        keywords: [document.title, document.excerpt].join(" "),
      })),
    ...options.cards
      .filter((card) => !card.archivedAt)
      .map((card) => ({
        id: card.id,
        type: "card" as const,
        title: card.title,
        subtitle: toPlainTextExcerpt(card.description || "Open the board for task details."),
        badge: "Card",
        href: `/app/project/${options.projectId}/board`,
        keywords: [card.title, card.description, card.labels.join(" ")].join(" "),
      })),
  ];

  const fuse = new Fuse(candidates, {
    threshold: 0.34,
    ignoreLocation: true,
    includeScore: true,
    keys: [
      { name: "title", weight: 0.5 },
      { name: "subtitle", weight: 0.25 },
      { name: "keywords", weight: 0.25 },
    ],
  });

  return fuse
    .search(options.query)
    .slice(0, 8)
    .map((result) => result.item satisfies SearchResult);
}
