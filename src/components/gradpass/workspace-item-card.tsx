import { Link } from "@tanstack/react-router";
import { Clock, ExternalLink, Minus, Plus, Trash2, Users } from "lucide-react";

import { LicenseBadge, ToolIcon } from "@/components/gradpass/tool-bits";
import { Button } from "@/components/ui/button";
import type { Tool, WorkspaceItem } from "@/lib/gradpass-data";
import { openToolExternally } from "@/lib/launch-tool";
import { cn } from "@/lib/utils";

export interface WorkspaceItemCardProps {
  item: WorkspaceItem;
  tool: Tool;
  onUpdateHours: (key: string, delta: number) => void;
  onUpdateSeats: (key: string, delta: number, maxSeats: number) => void;
  onRemove: (key: string) => void;
  className?: string;
}

export function WorkspaceItemCard({
  item,
  tool,
  onUpdateHours,
  onUpdateSeats,
  onRemove,
  className,
}: WorkspaceItemCardProps) {
  const variant = tool.variants.find((v) => v.id === item.variantId) ?? tool.variants[0];
  const maxSeats = variant?.maxSeats ?? 4;

  return (
    <li
      className={cn(
        "glass-chip flex flex-col gap-4 rounded-3xl p-4 sm:flex-row sm:items-center sm:p-5",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        <ToolIcon tool={tool} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/tools/$toolId"
              params={{ toolId: tool.id }}
              className="truncate font-display text-lg font-semibold hover:text-primary"
            >
              {tool.name}
            </Link>
            <LicenseBadge license={tool.license} />
          </div>
          <p className="mt-0.5 text-sm font-medium text-primary">{item.variantLabel}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {tool.vendor} · {item.course ?? "General coursework"}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
        <div className="glass flex items-center gap-1 rounded-full p-1">
          <span className="sr-only">Session hours for {tool.name}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="rounded-full"
            disabled={item.hours <= 1}
            aria-label={`Decrease hours for ${tool.name}`}
            onClick={() => onUpdateHours(item.key, -1)}
          >
            <Minus />
          </Button>
          <span className="inline-flex min-w-12 items-center justify-center gap-1 px-1 text-xs font-semibold">
            <Clock className="size-3.5 text-muted-foreground" />
            {item.hours}h
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="rounded-full"
            disabled={item.hours >= 12}
            aria-label={`Increase hours for ${tool.name}`}
            onClick={() => onUpdateHours(item.key, 1)}
          >
            <Plus />
          </Button>
        </div>

        <div className="glass flex items-center gap-1 rounded-full p-1">
          <span className="sr-only">Seats for {tool.name}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="rounded-full"
            disabled={item.seats <= 1}
            aria-label={`Decrease seats for ${tool.name}`}
            onClick={() => onUpdateSeats(item.key, -1, maxSeats)}
          >
            <Minus />
          </Button>
          <span className="inline-flex min-w-12 items-center justify-center gap-1 px-1 text-xs font-semibold">
            <Users className="size-3.5 text-muted-foreground" />
            {item.seats}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="rounded-full"
            disabled={item.seats >= maxSeats}
            aria-label={`Increase seats for ${tool.name}`}
            onClick={() => onUpdateSeats(item.key, 1, maxSeats)}
          >
            <Plus />
          </Button>
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:ml-0">
          <Button asChild variant="glass" size="icon-sm" className="rounded-full">
            <a
              href={tool.launchUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Launch ${tool.name}`}
              onClick={(e) => {
                if (item.mode === "desktop" && tool.desktopScheme) {
                  e.preventDefault();
                  openToolExternally(tool, "desktop");
                }
              }}
            >
              <ExternalLink className="size-3.5" />
            </a>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="rounded-full text-muted-foreground hover:text-destructive"
            aria-label={`Remove ${tool.name} from queue`}
            onClick={() => onRemove(item.key)}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>
    </li>
  );
}
