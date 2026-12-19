import { Link } from "@tanstack/react-router";
import { ExternalLink, Plus } from "lucide-react";
import { toast } from "sonner";

import { LicenseBadge, ToolIcon } from "@/components/gradpass/tool-bits";
import { Button } from "@/components/ui/button";
import type { Tool } from "@/lib/gradpass-data";
import { openToolExternally } from "@/lib/launch-tool";
import { cn } from "@/lib/utils";
import { useWorkspaceStore } from "@/stores/workspace-store";

export interface ToolCardProps {
  tool: Tool;
  className?: string;
}

export function ToolCard({ tool, className }: ToolCardProps) {
  const addItem = useWorkspaceStore((state) => state.addItem);
  const seatsFree = tool.seats ? tool.seats.total - tool.seats.inUse : null;

  function handleQueue() {
    const added = addItem({ tool });
    if (!added) return;
    toast.success(`${tool.name} added to your session queue`, {
      description: `${added.variantLabel} · ${added.hours}h reserved`,
    });
  }

  return (
    <li
      className={cn(
        "glass flex flex-col rounded-3xl p-5 transition-transform hover:-translate-y-1",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <ToolIcon tool={tool} />
        <LicenseBadge license={tool.license} />
      </div>

      <h3 className="mt-4 text-xl font-semibold">
        <Link
          to="/tools/$toolId"
          params={{ toolId: tool.id }}
          className="transition-colors hover:text-primary"
        >
          {tool.name}
        </Link>
      </h3>
      <p className="text-xs font-medium text-muted-foreground">
        {tool.vendor} · {tool.category}
      </p>
      <p className="mt-3 flex-1 text-sm text-muted-foreground">{tool.summary}</p>

      <div className="mt-5 flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          {seatsFree !== null && tool.seats
            ? `${seatsFree} of ${tool.seats.total} seats free`
            : "Unlimited use"}
        </span>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="glass"
            size="icon"
            className="size-9"
            aria-label={`Queue ${tool.name}`}
            title="Add to workspace queue"
            onClick={handleQueue}
          >
            <Plus className="size-4" />
          </Button>
          <Button asChild variant="glow" size="sm" className="h-9 px-4">
            <a
              href={tool.launchUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Launch ${tool.name} (${tool.launchLabel})`}
              onClick={(e) => {
                if (tool.desktopScheme) {
                  e.preventDefault();
                  openToolExternally(tool, "desktop");
                } else {
                  toast.success(`Opening ${tool.name}`, {
                    description: `Redirecting to ${tool.launchLabel}`,
                  });
                }
              }}
            >
              <ExternalLink /> Launch
            </a>
          </Button>
        </div>
      </div>
    </li>
  );
}
