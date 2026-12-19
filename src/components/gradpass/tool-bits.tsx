import { BadgeCheck, Leaf } from "lucide-react";

import type { License, Tint, Tool } from "@/lib/gradpass-data";
import { cn } from "@/lib/utils";

const tintClass: Record<Tint, string> = {
  cobalt: "from-tint-cobalt to-tint-cobalt/50",
  mint: "from-tint-mint to-tint-mint/50",
  peach: "from-tint-peach to-tint-peach/50",
  lilac: "from-tint-lilac to-tint-lilac/50",
  rose: "from-tint-rose to-tint-rose/50",
};

const sizeClass = {
  sm: "size-10 rounded-xl text-sm",
  md: "size-14 rounded-2xl text-lg",
  lg: "size-20 rounded-3xl text-2xl",
};

export function ToolIcon({
  tool,
  size = "md",
  className,
}: {
  tool: Pick<Tool, "mark" | "tint">;
  size?: keyof typeof sizeClass;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "glass-sheen inline-flex shrink-0 items-center justify-center border border-glass-border bg-linear-to-br font-display font-bold text-foreground shadow-glass",
        tintClass[tool.tint],
        sizeClass[size],
        className,
      )}
    >
      {tool.mark}
    </span>
  );
}

export function LicenseBadge({ license, className }: { license: License; className?: string }) {
  const licensed = license === "licensed";
  const Icon = licensed ? BadgeCheck : Leaf;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
        licensed ? "bg-licensed text-licensed-foreground" : "bg-open text-open-foreground",
        className,
      )}
    >
      <Icon className="size-3.5" />
      {licensed ? "School-licensed" : "Free & open-source"}
    </span>
  );
}

export function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="animate-rise mb-8 max-w-2xl">
      <p className="text-sm font-semibold text-primary">{eyebrow}</p>
      <h1 className="mt-1 text-4xl font-semibold text-balance sm:text-5xl">{title}</h1>
      {children ? <p className="mt-3 text-base text-muted-foreground">{children}</p> : null}
    </header>
  );
}

const statusTone: Record<string, string> = {
  Approved: "bg-open text-open-foreground",
  Active: "bg-open text-open-foreground",
  Confirmed: "bg-licensed text-licensed-foreground",
  "Under review": "bg-licensed text-licensed-foreground",
  Completed: "bg-muted text-muted-foreground",
  Cancelled: "bg-destructive/15 text-destructive",
  "Collecting demand": "bg-muted text-muted-foreground",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
        statusTone[status] ?? "bg-muted text-muted-foreground",
        className,
      )}
    >
      {status}
    </span>
  );
}
