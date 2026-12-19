import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, MessageSquarePlus, Search } from "lucide-react";
import { z } from "zod";

import { PageHeader, ToolIcon } from "@/components/gradpass/tool-bits";
import { ToolCard } from "@/components/gradpass/tool-card";
import { ToolCardSkeleton } from "@/components/gradpass/tool-card-skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToolsQuery } from "@/hooks/use-gradpass-queries";
import { categories, getTool, projects, student, tools } from "@/lib/gradpass-data";
import { openToolExternally } from "@/lib/launch-tool";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";

const title = "Software library — GradPass";
const description =
  "Browse every tool available to you, tagged as school-licensed or free and open-source, and launch it in your browser.";

export const Route = createFileRoute("/_portal/library")({
  validateSearch: z.object({
    q: z.string().optional(),
    license: z.string().optional(),
    cat: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Library,
});

const licenseFilters = [
  { value: undefined, label: "All tools" },
  { value: "licensed", label: "School-licensed" },
  { value: "open", label: "Free & open-source" },
] as const;

function Library() {
  const { q = "", license, cat } = Route.useSearch();
  const navigate = Route.useNavigate();
  const user = useAuthStore((state) => state.user) ?? student;
  const setSearchOpen = useUiStore((state) => state.setSearchOpen);

  const {
    data: shown,
    isLoading,
    isError,
    refetch,
  } = useToolsQuery({
    q: q || undefined,
    license,
    cat,
  });
  const recent = projects.slice(0, 3);

  return (
    <>
      <PageHeader
        eyebrow={`${user.school} · ${user.department}`}
        title={`Welcome back, ${user.firstName}`}
      >
        {tools.length} tools are open to you with this login. Launch immediately or queue sessions
        for group lab work.
      </PageHeader>

      <section aria-labelledby="continue" className="mb-10">
        <h2 id="continue" className="mb-3 text-lg font-semibold">
          Continue where you left off
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {recent.map((p) => {
            const tool = getTool(p.toolId);
            if (!tool) return null;
            return (
              <li key={p.id}>
                <a
                  href={tool.launchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    if (tool.desktopScheme) {
                      e.preventDefault();
                      openToolExternally(tool, "desktop");
                    }
                  }}
                  className="glass group flex items-center gap-3 rounded-3xl p-4 transition-transform hover:-translate-y-0.5"
                >
                  <ToolIcon tool={tool} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{p.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {p.course} · {p.lastSaved}
                    </span>
                  </span>
                  <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="all-tools">
        <h2 id="all-tools" className="sr-only">
          All tools
        </h2>
        <div className="glass z-30 mb-6 flex flex-col gap-3 rounded-3xl p-3 lg:sticky lg:top-20 lg:flex-row lg:items-center lg:rounded-full">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Search software"
              placeholder="Search AutoCAD, statistics, mapping…"
              value={q}
              onChange={(e) =>
                void navigate({
                  to: ".",
                  search: (prev) => ({ ...prev, q: e.target.value || undefined }),
                  replace: true,
                })
              }
              className="glass-chip h-11 rounded-full pl-11 pr-20"
            />
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="absolute right-3 top-1/2 hidden -translate-y-1/2 cursor-pointer rounded-md border border-glass-border bg-background/50 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground hover:text-foreground sm:inline-flex"
            >
              ⌘K
            </button>
          </div>
          <div role="group" aria-label="License type" className="glass-chip flex rounded-full p-1">
            {licenseFilters.map((f) => (
              <button
                key={f.label}
                type="button"
                aria-pressed={license === f.value}
                onClick={() =>
                  void navigate({
                    to: ".",
                    search: (prev) => ({ ...prev, license: f.value }),
                    replace: true,
                  })
                }
                className={cn(
                  "flex-1 cursor-pointer rounded-full px-2.5 py-2 text-xs font-medium whitespace-nowrap text-muted-foreground transition-colors sm:px-3.5 sm:text-sm",
                  license === f.value && "bg-primary text-primary-foreground shadow-glow",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {[undefined, ...categories].map((c) => (
            <button
              key={c ?? "all"}
              type="button"
              aria-pressed={cat === c}
              onClick={() =>
                void navigate({
                  to: ".",
                  search: (prev) => ({ ...prev, cat: c }),
                  replace: true,
                })
              }
              className={cn(
                "glass-chip cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                cat === c && "bg-accent text-accent-foreground",
              )}
            >
              {c ?? "Every subject"}
            </button>
          ))}
        </div>

        {isError ? (
          <div className="glass rounded-3xl p-10 text-center">
            <h3 className="text-xl font-semibold">Could not load the software catalog</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Please check your connection and try again.
            </p>
            <Button variant="glow" size="pill" className="mt-5" onClick={() => void refetch()}>
              Try again
            </Button>
          </div>
        ) : isLoading && !shown ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <ToolCardSkeleton key={index} />
            ))}
          </ul>
        ) : (shown?.length ?? 0) === 0 ? (
          <div className="glass rounded-3xl p-10 text-center">
            <h3 className="text-xl font-semibold">Nothing in the library matches that yet</h3>
            <p className="mt-2 text-muted-foreground">
              If your course needs it, tell the department so they can see the demand.
            </p>
            <Button asChild variant="glow" size="pill" className="mt-5">
              <Link to="/requests">
                <MessageSquarePlus /> Request this tool
              </Link>
            </Button>
          </div>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shown?.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
