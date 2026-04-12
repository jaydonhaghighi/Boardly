"use client";

import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function Select({
  value,
  onValueChange,
  placeholder,
  options,
}: {
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  options: Array<{ label: string; value: string }>;
}) {
  return (
    <SelectPrimitive.Root value={value} onValueChange={onValueChange}>
      <SelectPrimitive.Trigger className="inline-flex h-11 w-full items-center justify-between rounded-2xl border border-[var(--line-1)] bg-white px-4 text-sm text-[var(--ink-1)] outline-none transition focus:ring-4 focus:ring-[rgba(201,127,61,0.12)]">
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon>
          <ChevronDown className="size-4 text-[var(--ink-3)]" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={10}
          className="z-50 overflow-hidden rounded-3xl border border-white/70 bg-[var(--surface-3)] p-2 shadow-[0_24px_80px_rgba(57,40,22,0.18)]"
        >
          <SelectPrimitive.Viewport className="min-w-[220px]">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                className={cn(
                  "relative flex cursor-pointer items-center rounded-2xl px-4 py-3 pr-10 text-sm text-[var(--ink-2)] outline-none transition hover:bg-[var(--surface-1)] hover:text-[var(--ink-1)] focus:bg-[var(--surface-1)]",
                )}
              >
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="absolute right-3 inline-flex items-center text-[var(--accent-2)]">
                  <Check className="size-4" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
