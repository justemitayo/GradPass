import { createFileRoute } from "@tanstack/react-router";
import { CloudCheck, ExternalLink, FileStack, Folder, Users } from "lucide-react";

import { PageHeader, ToolIcon } from "@/components/gradpass/tool-bits";
import { ProjectSectionSkeleton } from "@/components/gradpass/tool-card-skeleton";
import { Button } from "@/components/ui/button";
import { useProjectsQuery } from "@/hooks/use-gradpass-queries";
import { getTool } from "@/lib/gradpass-data";
import { openToolExternally } from "@/lib/launch-tool";

export const Route = createFileRoute("/_portal/projects")({
  head: () => ({
    meta: [
      { title: "Project folders — GradPass" },
      {
        name: "description",
        content: "Your work, saved automatically into a folder for each course and assignment.",
      },
      { property: "og:title", content: "Project folders — GradPass" },
      {
        property: "og:description",
        content: "Your work, saved automatically into a folder for each course and assignment.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Projects,
});

function Projects() {
  const { data, isLoading, isError, refetch } = useProjectsQuery();

  const grouped = (data?.courses ?? [])
    .map((course) => ({
      course,
      items: (data?.projects ?? []).filter((p) => p.course === course.code),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <>
      <PageHeader eyebrow="Saved automatically" title="Project folders">
        Everything you do in a tool lands here, filed under the course and assignment it belongs to.
        Close the tab mid-session and it's still waiting.
      </PageHeader>

      {isError ? (
        <div className="glass rounded-3xl p-10 text-center">
          <h2 className="text-xl font-semibold">Could not load your project folders</h2>
          <Button variant="glow" size="pill" className="mt-5" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : isLoading ? (
        <div className="space-y-8">
          <ProjectSectionSkeleton />
          <ProjectSectionSkeleton />
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map(({ course, items }) => (
            <section key={course.code} className="glass rounded-[2rem] p-5 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="glass-chip inline-flex size-11 shrink-0 items-center justify-center rounded-2xl text-primary">
                  <Folder className="size-5" />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-2xl font-semibold">{course.code}</h2>
                  <p className="truncate text-sm text-muted-foreground">{course.title}</p>
                </div>
              </div>

              <ul className="mt-5 grid gap-4 md:grid-cols-2">
                {items.map((p) => {
                  const tool = getTool(p.toolId);
                  if (!tool) return null;
                  return (
                    <li key={p.id} className="glass-chip flex flex-col gap-4 rounded-3xl p-4">
                      <div className="flex items-center gap-3">
                        <ToolIcon tool={tool} size="sm" />
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-sans text-base font-semibold tracking-normal">
                            {p.name}
                          </h3>
                          <p className="truncate text-xs text-muted-foreground">
                            {p.assignment} · {tool.name}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <CloudCheck className="size-3.5 text-open-foreground" /> {p.lastSaved}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <FileStack className="size-3.5" /> {p.files} files
                        </span>
                        {p.group ? (
                          <span className="inline-flex items-center gap-1">
                            <Users className="size-3.5" /> {p.group}
                          </span>
                        ) : null}
                        <Button asChild variant="glow" size="sm" className="ml-auto h-8 px-4">
                          <a
                            href={tool.launchUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${p.name} in ${tool.name}`}
                            onClick={(e) => {
                              if (tool.desktopScheme) {
                                e.preventDefault();
                                openToolExternally(tool, "desktop");
                              }
                            }}
                          >
                            <ExternalLink /> Open
                          </a>
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
