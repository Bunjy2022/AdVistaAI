"use client";

import { cn } from "@/lib/utils";

type TabsProps<T extends string> = {
  value: T;
  onValueChange: (value: T) => void;
  options: { value: T; label: string }[];
};

export function SegmentedTabs<T extends string>({ value, onValueChange, options }: TabsProps<T>) {
  return (
    <div className="inline-flex rounded-md border bg-muted p-1">
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onValueChange(option.value)}
          className={cn(
            "h-8 rounded px-3 text-sm font-medium text-muted-foreground transition",
            value === option.value && "bg-background text-foreground shadow-sm"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
