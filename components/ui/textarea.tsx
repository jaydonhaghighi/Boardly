"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "min-h-28 w-full rounded-3xl border border-[var(--line-1)] bg-white px-4 py-3 text-sm text-[var(--ink-1)] outline-none transition placeholder:text-[var(--ink-3)] focus:border-[rgba(201,127,61,0.35)] focus:ring-4 focus:ring-[rgba(201,127,61,0.12)]",
      className,
    )}
    {...props}
  />
));

Textarea.displayName = "Textarea";
