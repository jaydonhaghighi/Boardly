"use client";

import { useEffect, useState } from "react";
import { onSnapshot } from "firebase/firestore";
import { MailPlus } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { invitesCollection } from "@/lib/firestore/references";
import { inviteWorkspaceMember } from "@/lib/firestore/workspace";
import type { Invite } from "@/lib/types";
import { AvatarStack } from "@/components/ui/avatar-stack";

export function SettingsView() {
  const { user } = useAuth();
  const { workspace, members, membership } = useWorkspace();
  const [inviteEmail, setInviteEmail] = useState("");
  const [pendingInvites, setPendingInvites] = useState<Invite[]>([]);

  useEffect(() => {
    if (!workspace) {
      return;
    }

    return onSnapshot(invitesCollection(workspace.id), (snapshot) => {
      const nextInvites = snapshot.docs
        .map((docSnapshot) => docSnapshot.data() as Invite)
        .filter((invite) => invite.status === "pending")
        .sort((left, right) => left.createdAt.localeCompare(right.createdAt) * -1);
      setPendingInvites(nextInvites);
    });
  }, [workspace]);

  if (!workspace || !membership || !user) {
    return null;
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
      <section className="rounded-[30px] border border-[var(--line-1)] bg-[rgba(255,255,255,0.78)] p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--ink-3)]">
          Workspace
        </p>
        <h1 className="mt-3 font-display text-5xl tracking-tight text-[var(--ink-1)]">
          {workspace.name}
        </h1>
        <p className="mt-4 max-w-2xl leading-8 text-[var(--ink-2)]">
          This is a private workspace. Everyone inside can see every project, note, and board in v1.
        </p>

        <div className="mt-8 rounded-[28px] bg-[var(--surface-1)] p-5">
          <p className="text-sm font-semibold text-[var(--ink-1)]">Team members</p>
          <div className="mt-4 flex items-center gap-4">
            <AvatarStack people={members} />
            <p className="text-sm text-[var(--ink-2)]">
              {members.length} member{members.length === 1 ? "" : "s"} in this workspace
            </p>
          </div>
          <div className="mt-5 grid gap-3">
            {members.map((memberRecord) => (
              <div
                key={memberRecord.membership.userId}
                className="flex items-center justify-between rounded-[22px] bg-white px-4 py-4"
              >
                <div>
                  <p className="font-semibold text-[var(--ink-1)]">
                    {memberRecord.user?.displayName ?? memberRecord.membership.userId}
                  </p>
                  <p className="text-sm text-[var(--ink-3)]">{memberRecord.user?.email}</p>
                </div>
                <span className="rounded-full bg-[rgba(77,124,107,0.12)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-[var(--accent-2)]">
                  {memberRecord.membership.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="rounded-[30px] border border-[var(--line-1)] bg-[rgba(255,255,255,0.78)] p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[rgba(201,127,61,0.12)] text-[var(--accent-1)]">
              <MailPlus className="size-5" />
            </div>
            <div>
              <h2 className="font-display text-3xl text-[var(--ink-1)]">Invite a teammate</h2>
              <p className="text-sm leading-6 text-[var(--ink-2)]">
                Owners can add teammates by email. Invites are claimed automatically on sign-in.
              </p>
            </div>
          </div>

          {membership.role !== "owner" ? (
            <div className="mt-6 rounded-[24px] bg-[var(--surface-1)] px-4 py-4 text-sm text-[var(--ink-2)]">
              Only workspace owners can create invites.
            </div>
          ) : (
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Input
                onChange={(event) => setInviteEmail(event.target.value)}
                placeholder="teammate@company.com"
                type="email"
                value={inviteEmail}
              />
              <Button
                onClick={async () => {
                  try {
                    await inviteWorkspaceMember({
                      workspaceId: workspace.id,
                      email: inviteEmail,
                      invitedBy: user.uid,
                    });
                    setInviteEmail("");
                    toast.success("Invite saved.");
                  } catch (error) {
                    toast.error(
                      error instanceof Error ? error.message : "Unable to create invite.",
                    );
                  }
                }}
                type="button"
              >
                Send invite
              </Button>
            </div>
          )}
        </div>

        <div className="rounded-[30px] border border-[var(--line-1)] bg-[rgba(255,255,255,0.78)] p-6">
          <h3 className="font-display text-3xl text-[var(--ink-1)]">Pending invites</h3>
          <div className="mt-5 space-y-3">
            {pendingInvites.length === 0 ? (
              <div className="rounded-[24px] bg-[var(--surface-1)] px-4 py-4 text-sm text-[var(--ink-2)]">
                No pending invites yet.
              </div>
            ) : (
              pendingInvites.map((invite) => (
                <div
                  key={invite.id}
                  className="rounded-[24px] bg-[var(--surface-1)] px-4 py-4"
                >
                  <p className="font-semibold text-[var(--ink-1)]">{invite.emailLower}</p>
                  <p className="text-sm text-[var(--ink-3)]">
                    Role: {invite.role} • Pending
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
