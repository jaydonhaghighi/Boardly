export type WorkspaceRole = "owner" | "member";
export type ArchiveState = "active" | "archived";
export type InviteStatus = "pending" | "accepted";

export interface AppUser {
  id: string;
  email: string;
  emailLower: string;
  displayName: string;
  photoURL: string | null;
  defaultWorkspaceId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  archivedState: ArchiveState;
}

export interface Membership {
  id: string;
  workspaceId: string;
  userId: string;
  role: WorkspaceRole;
  createdAt: string;
  joinedAt: string;
}

export interface WorkspaceMember {
  membership: Membership;
  user: AppUser | null;
}

export interface Project {
  id: string;
  workspaceId: string;
  boardId: string;
  name: string;
  description: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
  accentColor: string;
}

export interface Folder {
  id: string;
  workspaceId: string;
  projectId: string;
  name: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
}

export interface DocumentRecord {
  id: string;
  workspaceId: string;
  projectId: string;
  folderId: string | null;
  title: string;
  excerpt: string;
  linkedCardIds: string[];
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
}

export interface Board {
  id: string;
  workspaceId: string;
  projectId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface Column {
  id: string;
  workspaceId: string;
  projectId: string;
  boardId: string;
  title: string;
  position: number;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
}

export interface CardRecord {
  id: string;
  workspaceId: string;
  projectId: string;
  boardId: string;
  columnId: string;
  title: string;
  description: string;
  labels: string[];
  assigneeId: string | null;
  dueDate: string | null;
  linkedDocumentIds: string[];
  position: number;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
}

export interface Invite {
  id: string;
  workspaceId: string;
  emailLower: string;
  invitedBy: string;
  role: WorkspaceRole;
  status: InviteStatus;
  createdAt: string;
  acceptedAt: string | null;
}

export interface DocumentPresence {
  id: string;
  userId: string;
  displayName: string;
  photoURL: string | null;
  color: string;
  lastSeenAt: string;
}

export interface SearchResult {
  id: string;
  type: "document" | "card";
  title: string;
  subtitle: string;
  href: string;
  badge: string;
}
