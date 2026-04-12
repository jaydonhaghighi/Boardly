"use client";

import { useEffect, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import Collaboration from "@tiptap/extension-collaboration";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import TaskItem from "@tiptap/extension-task-item";
import TaskList from "@tiptap/extension-task-list";
import StarterKit from "@tiptap/starter-kit";
import { Heading1, Heading2, List, ListChecks, Quote, TextQuote } from "lucide-react";
import { FirestoreYjsProvider } from "@/lib/editor/firestore-yjs-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const slashCommands = [
  {
    icon: Heading1,
    label: "Heading 1",
    value: "h1",
    run: (editor: NonNullable<ReturnType<typeof useEditor>>) =>
      editor.chain().focus().toggleHeading({ level: 1 }).run(),
  },
  {
    icon: Heading2,
    label: "Heading 2",
    value: "h2",
    run: (editor: NonNullable<ReturnType<typeof useEditor>>) =>
      editor.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    icon: List,
    label: "Bullet list",
    value: "bullet",
    run: (editor: NonNullable<ReturnType<typeof useEditor>>) =>
      editor.chain().focus().toggleBulletList().run(),
  },
  {
    icon: ListChecks,
    label: "Checklist",
    value: "checklist",
    run: (editor: NonNullable<ReturnType<typeof useEditor>>) =>
      editor.chain().focus().toggleTaskList().run(),
  },
  {
    icon: Quote,
    label: "Quote",
    value: "quote",
    run: (editor: NonNullable<ReturnType<typeof useEditor>>) =>
      editor.chain().focus().toggleBlockquote().run(),
  },
];

function getSlashState(editor: NonNullable<ReturnType<typeof useEditor>>) {
  const { from, $from } = editor.state.selection;
  const textBefore = $from.parent.textContent.slice(0, $from.parentOffset);
  const slashIndex = textBefore.lastIndexOf("/");

  if (slashIndex < 0) {
    return null;
  }

  const query = textBefore.slice(slashIndex + 1);
  if (query.includes(" ")) {
    return null;
  }

  return {
    from: from - (textBefore.length - slashIndex),
    to: from,
    query,
  };
}

export function CollaborativeEditor({
  workspaceId,
  projectId,
  documentId,
  onTextChange,
}: {
  workspaceId: string;
  projectId: string;
  documentId: string;
  onTextChange: (text: string) => void;
}) {
  return (
    <CollaborativeEditorInner
      documentId={documentId}
      key={`${workspaceId}-${projectId}-${documentId}`}
      onTextChange={onTextChange}
      projectId={projectId}
      workspaceId={workspaceId}
    />
  );
}

function CollaborativeEditorInner({
  workspaceId,
  projectId,
  documentId,
  onTextChange,
}: {
  workspaceId: string;
  projectId: string;
  documentId: string;
  onTextChange: (text: string) => void;
}) {
  const [provider] = useState(
    () =>
      new FirestoreYjsProvider({
        workspaceId,
        projectId,
        documentId,
      }),
  );
  const [isSynced, setIsSynced] = useState(false);
  const [slashState, setSlashState] = useState<{
    query: string;
    from: number;
    to: number;
  } | null>(null);

  useEffect(() => {
    provider.connect(setIsSynced);

    return () => {
      provider.disconnect();
    };
  }, [provider]);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ undoRedo: false }),
      Collaboration.configure({ document: provider.doc }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Link.configure({
        autolink: true,
        openOnClick: false,
      }),
      Placeholder.configure({
        placeholder: "Type / to insert a block, or start writing…",
      }),
    ],
    editorProps: {
      attributes: {
        class:
          "tiptap rounded-[28px] bg-white px-6 py-6 text-[var(--ink-2)] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]",
      },
    },
    onCreate: ({ editor: createdEditor }) => {
      onTextChange(createdEditor.getText());
    },
    onUpdate: ({ editor: activeEditor }) => {
      onTextChange(activeEditor.getText());
      setSlashState(getSlashState(activeEditor));
    },
    onSelectionUpdate: ({ editor: activeEditor }) => {
      setSlashState(getSlashState(activeEditor));
    },
  });

  const filteredCommands = slashState
    ? slashCommands.filter((command) =>
        command.label.toLowerCase().includes(slashState.query.toLowerCase()),
      )
    : [];

  function runSlashCommand(command: (typeof slashCommands)[number]) {
    if (!editor || !slashState) {
      return;
    }

    editor.chain().focus().deleteRange({ from: slashState.from, to: slashState.to }).run();
    command.run(editor);
    setSlashState(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-[24px] border border-[var(--line-1)] bg-[rgba(255,255,255,0.82)] px-4 py-3 text-sm text-[var(--ink-2)]">
        <div className="flex items-center gap-2">
          <TextQuote className="size-4 text-[var(--accent-2)]" />
          Live collaborative note
        </div>
        <span
          className={cn(
            "rounded-full px-3 py-1 text-xs font-semibold",
            isSynced
              ? "bg-[rgba(77,124,107,0.12)] text-[var(--accent-2)]"
              : "bg-[rgba(201,127,61,0.14)] text-[var(--accent-1)]",
          )}
        >
          {isSynced ? "Synced" : "Syncing"}
        </span>
      </div>

      <div className="prose-editor relative">
        <EditorContent editor={editor} />
        {slashState && filteredCommands.length > 0 ? (
          <div className="absolute left-6 top-6 z-10 w-64 rounded-[28px] border border-[var(--line-1)] bg-[var(--surface-3)] p-2 shadow-[0_24px_80px_rgba(57,40,22,0.16)]">
            {filteredCommands.map((command) => {
              const Icon = command.icon;
              return (
                <button
                  key={command.value}
                  className="flex w-full items-center gap-3 rounded-[20px] px-4 py-3 text-left text-sm text-[var(--ink-2)] transition hover:bg-[var(--surface-1)] hover:text-[var(--ink-1)]"
                  onClick={() => runSlashCommand(command)}
                  type="button"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--surface-1)] text-[var(--accent-2)]">
                    <Icon className="size-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--ink-1)]">{command.label}</p>
                    <p className="text-xs text-[var(--ink-3)]">Insert with /{command.value}</p>
                  </div>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        {slashCommands.map((command) => {
          const Icon = command.icon;
          return (
            <Button
              key={command.value}
              onClick={() => editor && command.run(editor)}
              type="button"
              variant="ghost"
            >
              <Icon className="size-4" />
              {command.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
