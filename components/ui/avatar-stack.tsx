import type { DocumentPresence, WorkspaceMember } from "@/lib/types";
import { cn, initials } from "@/lib/utils";

export function AvatarStack({
  people,
  className,
}: {
  people: Array<DocumentPresence | WorkspaceMember>;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center", className)}>
      {people.map((person, index) => {
        const maybePresence = "displayName" in person ? person : person.user;
        const label = maybePresence?.displayName ?? "Boardly";
        const color = "color" in person ? person.color : "#8d6650";

        return (
          <div
            key={`${label}-${index}`}
            className="-ml-2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--surface-0)] text-xs font-semibold text-white first:ml-0"
            style={{ backgroundColor: color }}
            title={label}
          >
            {initials(label)}
          </div>
        );
      })}
    </div>
  );
}
