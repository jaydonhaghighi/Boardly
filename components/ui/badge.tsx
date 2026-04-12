import { cn } from "@/lib/utils";

export function Badge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-[rgba(77,124,107,0.12)] px-3 py-1 text-xs font-semibold text-[var(--accent-2)]",
        className,
      )}
    >
      {children}
    </span>
  );
}
