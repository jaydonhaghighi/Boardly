"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { getDoc, onSnapshot } from "firebase/firestore";
import { useAuth } from "@/components/providers/auth-provider";
import {
  membershipDocRef,
  membershipsCollection,
  projectsCollection,
  userDocRef,
  workspaceDocRef,
} from "@/lib/firestore/references";
import type {
  AppUser,
  Membership,
  Project,
  Workspace,
  WorkspaceMember,
} from "@/lib/types";

interface WorkspaceContextValue {
  workspace: Workspace | null;
  membership: Membership | null;
  projects: Project[];
  members: WorkspaceMember[];
  loading: boolean;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function sortProjects(projects: Project[]) {
  return [...projects].sort((left, right) => left.createdAt.localeCompare(right.createdAt));
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { user, status } = useAuth();
  const [defaultWorkspaceId, setDefaultWorkspaceId] = useState<string | null>(null);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [membership, setMembership] = useState<Membership | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status !== "authenticated" || !user) {
      return;
    }

    const unsubscribe = onSnapshot(userDocRef(user.uid), (snapshot) => {
      setLoading(true);

      const nextUser = snapshot.exists() ? (snapshot.data() as AppUser) : null;
      const nextWorkspaceId = nextUser?.defaultWorkspaceId ?? null;

      setDefaultWorkspaceId(nextWorkspaceId);

      if (!nextWorkspaceId) {
        setWorkspace(null);
        setMembership(null);
        setProjects([]);
        setMembers([]);
        setLoading(false);
      }
    });

    return unsubscribe;
  }, [status, user]);

  useEffect(() => {
    if (status !== "authenticated" || !user || !defaultWorkspaceId) {
      return;
    }

    const unsubscribe = onSnapshot(
      membershipDocRef(defaultWorkspaceId, user.uid),
      (snapshot) => {
        if (!snapshot.exists()) {
          setMembership(null);
          setWorkspace(null);
          setProjects([]);
          setMembers([]);
          setLoading(false);
          return;
        }

        setMembership(snapshot.data() as Membership);
      },
    );

    return unsubscribe;
  }, [defaultWorkspaceId, status, user]);

  useEffect(() => {
    if (!membership) {
      return;
    }

    const unsubscribeWorkspace = onSnapshot(
      workspaceDocRef(membership.workspaceId),
      (snapshot) => {
        setWorkspace(snapshot.exists() ? (snapshot.data() as Workspace) : null);
      },
    );

    const unsubscribeProjects = onSnapshot(
      projectsCollection(membership.workspaceId),
      (snapshot) => {
        const nextProjects = snapshot.docs
          .map((docSnapshot) => docSnapshot.data() as Project)
          .filter((project) => !project.archivedAt);
        setProjects(sortProjects(nextProjects));
      },
    );

    const unsubscribeMembers = onSnapshot(
      membershipsCollection(membership.workspaceId),
      async (snapshot) => {
        const nextMemberships = snapshot.docs.map(
          (docSnapshot) => docSnapshot.data() as Membership,
        );

        const people = await Promise.all(
          nextMemberships.map(async (memberRecord) => {
            const userSnapshot = await getDoc(userDocRef(memberRecord.userId));
            return {
              membership: memberRecord,
              user: userSnapshot.exists() ? (userSnapshot.data() as AppUser) : null,
            } satisfies WorkspaceMember;
          }),
        );

        setMembers(people);
        setLoading(false);
      },
    );

    return () => {
      unsubscribeWorkspace();
      unsubscribeProjects();
      unsubscribeMembers();
    };
  }, [membership]);

  return (
    <WorkspaceContext.Provider
      value={{
        workspace: status === "authenticated" ? workspace : null,
        membership: status === "authenticated" ? membership : null,
        projects: status === "authenticated" ? projects : [],
        members: status === "authenticated" ? members : [],
        loading:
          status === "loading" ||
          (status === "authenticated" && (!membership || loading)),
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider.");
  }

  return context;
}
