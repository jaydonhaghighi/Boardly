"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-2xl border border-[var(--line-1)] bg-white px-4 text-sm text-[var(--ink-1)] outline-none transition placeholder:text-[var(--ink-3)] focus:border-[rgba(201,127,61,0.35)] focus:ring-4 focus:ring-[rgba(201,127,61,0.12)]",
        className,
      )}
      {...props}
    />
  ),
);

Input.displayName = "Input";
