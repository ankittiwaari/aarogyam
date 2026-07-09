import * as RadixTabs from "@radix-ui/react-tabs";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export type TabItem = {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
};

type TabsProps = {
  value: string;
  onValueChange: (value: string) => void;
  items: TabItem[];
  children: ReactNode; // <Tabs.Panel> elements
  className?: string;
};

export function Tabs({
  value,
  onValueChange,
  items,
  children,
  className,
}: TabsProps) {
  return (
    <RadixTabs.Root
      value={value}
      onValueChange={onValueChange}
      className={className}
    >
      <RadixTabs.List
        className="flex items-stretch gap-1 border-b border-[var(--color-border)]"
        aria-orientation="horizontal"
      >
        {items.map((item) => (
          <RadixTabs.Trigger
            key={item.value}
            value={item.value}
            className={cn(
              "inline-flex items-center gap-2 px-4 min-h-[var(--tap-min)] -mb-px",
              "text-[length:var(--font-size-sm)] font-[var(--fw-medium)]",
              "border-b-2 border-transparent text-[var(--color-text-secondary)]",
              "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
              "hover:text-[var(--color-text)]",
              "focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
              "data-[state=active]:border-[var(--color-primary)] data-[state=active]:text-[var(--color-primary)] data-[state=active]:font-[var(--fw-semibold)]",
            )}
          >
            {item.icon}
            {item.label}
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
      {children}
    </RadixTabs.Root>
  );
}

export function TabPanel({
  value,
  children,
  className,
}: {
  value: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <RadixTabs.Content
      value={value}
      className={cn(
        "pt-[var(--space-section)] focus-visible:outline-none",
        className,
      )}
    >
      {children}
    </RadixTabs.Content>
  );
}
