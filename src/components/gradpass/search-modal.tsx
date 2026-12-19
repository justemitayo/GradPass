import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Folder, Play, Search } from "lucide-react";
import { useEffect, useState } from "react";

import { LicenseBadge, ToolIcon } from "@/components/gradpass/tool-bits";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { courses, getTool, projects, tools } from "@/lib/gradpass-data";
import { openToolExternally } from "@/lib/launch-tool";
import { useUiStore } from "@/stores/ui-store";

export function SearchModal() {
  const open = useUiStore((state) => state.searchOpen);
  const setOpen = useUiStore((state) => state.setSearchOpen);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(!useUiStore.getState().searchOpen);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setOpen]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const term = query.trim().toLowerCase();
  const matchedTools = tools.filter(
    (t) =>
      !term ||
      `${t.name} ${t.vendor} ${t.category} ${t.courses.join(" ")}`.toLowerCase().includes(term),
  );
  const matchedProjects = projects.filter(
    (p) => !term || `${p.name} ${p.course} ${p.assignment}`.toLowerCase().includes(term),
  );
  const matchedCourses = term
    ? courses.filter((c) => `${c.code} ${c.title}`.toLowerCase().includes(term))
    : [];

  function goToTool(toolId: string) {
    setOpen(false);
    void navigate({ to: "/tools/$toolId", params: { toolId } });
  }

  function launchTool(toolId: string) {
    const tool = getTool(toolId);
    setOpen(false);
    if (!tool) return;
    openToolExternally(tool, tool.desktopScheme ? "desktop" : "cloud");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="glass-strong max-w-xl rounded-[2rem] border-glass-border p-0 sm:rounded-[2rem]">
        <DialogHeader className="sr-only">
          <DialogTitle>Search GradPass</DialogTitle>
          <DialogDescription>
            Find licensed software, open-source tools, course folders, and recent projects.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3 border-b border-border px-5 py-4 pr-12">
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <Input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search AutoCAD, MATLAB, CVE 301, projects…"
            className="h-auto border-0 bg-transparent px-0 py-0 text-base shadow-none focus-visible:ring-0"
          />
          <kbd className="glass-chip hidden rounded-md px-2 py-0.5 text-[11px] font-semibold text-muted-foreground sm:inline">
            Esc
          </kbd>
        </div>

        <div className="max-h-[60vh] space-y-5 overflow-y-auto p-5">
          <section>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Software ({matchedTools.length})
            </p>
            {matchedTools.length === 0 ? (
              <p className="rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">
                No tools match &ldquo;{query}&rdquo;.
              </p>
            ) : (
              <ul className="space-y-2">
                {matchedTools.slice(0, 6).map((tool) => (
                  <li
                    key={tool.id}
                    className="glass-chip flex items-center gap-3 rounded-2xl p-2.5 pr-3 transition-colors hover:bg-glass-strong"
                  >
                    <button
                      type="button"
                      onClick={() => goToTool(tool.id)}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                    >
                      <ToolIcon tool={tool} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{tool.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {tool.vendor} · {tool.category}
                        </span>
                      </span>
                    </button>
                    <LicenseBadge license={tool.license} className="hidden sm:inline-flex" />
                    <button
                      type="button"
                      aria-label={`Launch ${tool.name}`}
                      onClick={() => launchTool(tool.id)}
                      className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow transition-transform hover:scale-105"
                    >
                      <Play className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {matchedProjects.length > 0 ? (
            <section>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Project folders
              </p>
              <ul className="space-y-1.5">
                {matchedProjects.slice(0, 4).map((project) => {
                  const tool = getTool(project.toolId);
                  return (
                    <li key={project.id}>
                      <button
                        type="button"
                        onClick={() => launchTool(project.toolId)}
                        className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 text-left text-sm transition-colors hover:bg-glass-strong"
                      >
                        <Folder className="size-4 shrink-0 text-primary" />
                        <span className="min-w-0 flex-1 truncate font-medium">{project.name}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {project.course}
                          {tool ? ` · ${tool.name}` : ""}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          {matchedCourses.length > 0 ? (
            <section>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Courses
              </p>
              <ul className="space-y-1.5">
                {matchedCourses.map((course) => (
                  <li key={course.code}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        void navigate({ to: "/library", search: { q: course.code } });
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded-2xl px-3 py-2 text-left text-sm transition-colors hover:bg-glass-strong"
                    >
                      <span>
                        <strong className="font-semibold">{course.code}</strong>{" "}
                        <span className="text-muted-foreground">{course.title}</span>
                      </span>
                      <ArrowRight className="size-4 text-muted-foreground" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
