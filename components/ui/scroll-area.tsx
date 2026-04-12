"use client";

import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";

export function ScrollArea({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <ScrollAreaPrimitive.Root className={className}>
      <ScrollAreaPrimitive.Viewport className="h-full w-full rounded-[inherit]">
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollAreaPrimitive.ScrollAreaScrollbar
        orientation="vertical"
        className="flex w-2.5 touch-none p-0.5"
      >
        <ScrollAreaPrimitive.ScrollAreaThumb className="flex-1 rounded-full bg-[rgba(111,89,67,0.18)]" />
      </ScrollAreaPrimitive.ScrollAreaScrollbar>
      <ScrollAreaPrimitive.ScrollAreaScrollbar
        orientation="horizontal"
        className="flex h-2.5 touch-none p-0.5"
      >
        <ScrollAreaPrimitive.ScrollAreaThumb className="flex-1 rounded-full bg-[rgba(111,89,67,0.18)]" />
      </ScrollAreaPrimitive.ScrollAreaScrollbar>
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}
