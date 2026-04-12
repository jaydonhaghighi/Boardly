import { format, formatDistanceToNowStrict, isValid, parseISO } from "date-fns";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function nowIso() {
  return new Date().toISOString();
}

export function formatDateLabel(value?: string | null) {
  if (!value) {
    return "No date";
  }

  const parsed = parseISO(value);
  if (!isValid(parsed)) {
    return value;
  }

  return format(parsed, "MMM d, yyyy");
}

export function formatRelativeLabel(value?: string | null) {
  if (!value) {
    return "just now";
  }

  const parsed = parseISO(value);
  if (!isValid(parsed)) {
    return value;
  }

  return formatDistanceToNowStrict(parsed, { addSuffix: true });
}

export function initials(name?: string | null) {
  if (!name) {
    return "B";
  }

  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function titleFromEmail(email?: string | null) {
  if (!email) {
    return "Boardly workspace";
  }

  const handle = email.split("@")[0];
  return `${handle.charAt(0).toUpperCase()}${handle.slice(1)} workspace`;
}

export function getFirstName(name?: string | null) {
  if (!name) {
    return "there";
  }

  return name.split(" ")[0] ?? "there";
}

export function pickPresenceColor(seed: string) {
  const palette = ["#c97f3d", "#4d7c6b", "#8d6650", "#b65742", "#6f6ab2"];
  const score = seed.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return palette[score % palette.length] ?? palette[0];
}

export function toPlainTextExcerpt(text: string, maxLength = 180) {
  const compact = text.replace(/\s+/g, " ").trim();
  if (compact.length <= maxLength) {
    return compact;
  }

  return `${compact.slice(0, maxLength - 1)}…`;
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function reorderItems<T extends { id: string }>(
  items: T[],
  activeId: string,
  overId: string,
) {
  const currentIndex = items.findIndex((item) => item.id === activeId);
  const targetIndex = items.findIndex((item) => item.id === overId);

  if (currentIndex < 0 || targetIndex < 0) {
    return items;
  }

  const next = [...items];
  const [moved] = next.splice(currentIndex, 1);
  next.splice(targetIndex, 0, moved);
  return next;
}
