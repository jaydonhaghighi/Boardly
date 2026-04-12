"use client";

import {
  onSnapshot,
  orderBy,
  query,
  setDoc,
  doc,
  type Unsubscribe,
} from "firebase/firestore";
import * as Y from "yjs";
import { documentUpdatesCollection } from "@/lib/firestore/references";
import { nowIso } from "@/lib/utils";

const REMOTE_ORIGIN = "firestore-remote";

function toBase64(value: Uint8Array) {
  return btoa(String.fromCharCode(...value));
}

function fromBase64(value: string) {
  const binary = atob(value);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

export class FirestoreYjsProvider {
  readonly doc = new Y.Doc();
  readonly clientId = crypto.randomUUID();

  private seenUpdateIds = new Set<string>();
  private pendingUpdates: Uint8Array[] = [];
  private unsubscribeUpdates: Unsubscribe | null = null;
  private flushHandle: ReturnType<typeof setTimeout> | null = null;
  private onSyncChange?: (isSynced: boolean) => void;

  constructor(
    private readonly options: {
      workspaceId: string;
      projectId: string;
      documentId: string;
    },
  ) {
    this.doc.on("update", this.handleLocalUpdate);
  }

  connect(onSyncChange?: (isSynced: boolean) => void) {
    this.onSyncChange = onSyncChange;
    const updatesQuery = query(
      documentUpdatesCollection(
        this.options.workspaceId,
        this.options.projectId,
        this.options.documentId,
      ),
      orderBy("createdAt", "asc"),
    );

    this.unsubscribeUpdates = onSnapshot(updatesQuery, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        const updateId = change.doc.id;
        if (this.seenUpdateIds.has(updateId)) {
          return;
        }

        this.seenUpdateIds.add(updateId);
        const payload = change.doc.data() as { data: string };
        Y.applyUpdate(this.doc, fromBase64(payload.data), REMOTE_ORIGIN);
      });

      this.onSyncChange?.(true);
    });
  }

  disconnect() {
    this.doc.off("update", this.handleLocalUpdate);

    if (this.flushHandle) {
      clearTimeout(this.flushHandle);
      this.flushHandle = null;
    }

    void this.flushPendingUpdates();
    this.unsubscribeUpdates?.();
    this.doc.destroy();
  }

  private handleLocalUpdate = (update: Uint8Array, origin: unknown) => {
    if (origin === REMOTE_ORIGIN) {
      return;
    }

    this.pendingUpdates.push(update);
    if (!this.flushHandle) {
      this.flushHandle = setTimeout(() => {
        this.flushHandle = null;
        void this.flushPendingUpdates();
      }, 700);
    }
  };

  private async flushPendingUpdates() {
    if (this.pendingUpdates.length === 0) {
      return;
    }

    const mergedUpdate = Y.mergeUpdates(this.pendingUpdates);
    this.pendingUpdates = [];
    const updateRef = doc(
      documentUpdatesCollection(
        this.options.workspaceId,
        this.options.projectId,
        this.options.documentId,
      ),
    );

    await setDoc(updateRef, {
      clientId: this.clientId,
      createdAt: nowIso(),
      data: toBase64(mergedUpdate),
    });
  }
}
