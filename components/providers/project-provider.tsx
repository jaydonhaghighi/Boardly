"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  type ReactNode,
} from "react";
import { onSnapshot } from "firebase/firestore";
import { useParams } from "next/navigation";
import { useWorkspace } from "@/components/providers/workspace-provider";
import {
  boardDocRef,
  cardsCollection,
  columnsCollection,
  documentsCollection,
  foldersCollection,
} from "@/lib/firestore/references";
import type {
  Board,
  CardRecord,
  Column,
  DocumentRecord,
  Folder,
  Project,
} from "@/lib/types";

interface ProjectContextValue {
  project: Project | null;
  board: Board | null;
  columns: Column[];
  cards: CardRecord[];
  folders: Folder[];
  documents: DocumentRecord[];
  loading: boolean;
}

const ProjectContext = createContext<ProjectContextValue | null>(null);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const params = useParams<{ projectId?: string }>();
  const { membership, projects } = useWorkspace();
  const [board, setBoard] = useState<Board | null>(null);
  const [columns, setColumns] = useState<Column[]>([]);
  const [cards, setCards] = useState<CardRecord[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const project = useMemo(
    () => projects.find((item) => item.id === params.projectId) ?? null,
    [params.projectId, projects],
  );

  useEffect(() => {
    if (!membership || !project) {
      return;
    }

    const unsubscribers = [
      onSnapshot(boardDocRef(membership.workspaceId, project.id, project.boardId), (snapshot) => {
        setBoard(snapshot.exists() ? (snapshot.data() as Board) : null);
      }),
      onSnapshot(
        columnsCollection(membership.workspaceId, project.id, project.boardId),
        (snapshot) => {
          const nextColumns = snapshot.docs
            .map((docSnapshot) => docSnapshot.data() as Column)
            .filter((column) => !column.archivedAt)
            .sort((left, right) => left.position - right.position);
          setColumns(nextColumns);
        },
      ),
      onSnapshot(cardsCollection(membership.workspaceId, project.id, project.boardId), (snapshot) => {
        const nextCards = snapshot.docs
          .map((docSnapshot) => docSnapshot.data() as CardRecord)
          .sort((left, right) => left.position - right.position);
        setCards(nextCards);
      }),
      onSnapshot(documentsCollection(membership.workspaceId, project.id), (snapshot) => {
        const nextDocuments = snapshot.docs
          .map((docSnapshot) => docSnapshot.data() as DocumentRecord)
          .sort((left, right) => left.updatedAt.localeCompare(right.updatedAt) * -1);
        setDocuments(nextDocuments);
      }),
      onSnapshot(foldersCollection(membership.workspaceId, project.id), (snapshot) => {
        const nextFolders = snapshot.docs
          .map((docSnapshot) => docSnapshot.data() as Folder)
          .filter((folder) => !folder.archivedAt)
          .sort((left, right) => left.name.localeCompare(right.name));
        setFolders(nextFolders);
        setLoading(false);
      }),
    ];

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [membership, project]);

  return (
    <ProjectContext.Provider
      value={{
        project,
        board: project ? board : null,
        columns: project ? columns : [],
        cards: project ? cards : [],
        folders: project ? folders : [],
        documents: project ? documents : [],
        loading: Boolean(project) && loading,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error("useProject must be used inside ProjectProvider.");
  }

  return context;
}
