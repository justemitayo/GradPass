import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink, Monitor } from "lucide-react";
import { z } from "zod";

import { Backdrop } from "@/components/gradpass/backdrop";
import { LicenseBadge, ToolIcon } from "@/components/gradpass/tool-bits";
import { Button } from "@/components/ui/button";
import { getTool } from "@/lib/gradpass-data";
import { openToolExternally } from "@/lib/launch-tool";

export const Route = createFileRoute("/launch/$toolId")({
  validateSearch: z.object({
    project: z.string().optional(),
    variant: z.string().optional(),
  }),
  loader: ({ params }) => {
    const tool = getTool(params.toolId);
    if (!tool) throw notFound();
    return tool;
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `Open ${loaderData.name} — GradPass` : "Launch — GradPass";
    const description = loaderData
      ? `Redirect to ${loaderData.name} on your system or open ${loaderData.launchLabel} in your browser.`
      : "This tool is not in the GradPass library.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  component: LaunchRedirect,
  notFoundComponent: () => (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Backdrop />
      <div className="glass rounded-3xl p-10 text-center">
        <h1 className="text-3xl font-semibold">That tool isn't in the library</h1>
        <Button asChild variant="glow" size="pill" className="mt-5">
          <Link to="/library">Back to library</Link>
        </Button>
      </div>
    </div>
  ),
  errorComponent: ({ error }: ErrorComponentProps) => (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Backdrop />
      <div className="glass rounded-3xl p-10 text-center">
        <h1 className="text-2xl font-semibold">Could not open this tool</h1>
        <p className="mt-2 text-muted-foreground">
          {error instanceof Error ? error.message : "Please try again."}
        </p>
      </div>
    </div>
  ),
});

function LaunchRedirect() {
  const tool = Route.useLoaderData();

  return (
    <div className="relative flex min-h-screen items-center justify-center p-6">
      <Backdrop />

      <main className="glass glass-sheen animate-rise w-full max-w-lg rounded-[2rem] p-8 text-center sm:p-10">
        <div className="flex justify-center">
          <ToolIcon tool={tool} size="lg" />
        </div>
        <div className="mt-4 flex justify-center">
          <LicenseBadge license={tool.license} />
        </div>
        <h1 className="mt-4 text-3xl font-semibold">Open {tool.name}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          GradPass redirects you directly to the real app on your computer or its official web
          version at <strong className="text-foreground">{tool.launchLabel}</strong>.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild variant="glow" size="pill" className="h-11 px-7">
            <a href={tool.launchUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink /> Open web version
            </a>
          </Button>
          {tool.desktopScheme ? (
            <Button
              type="button"
              variant="glass"
              size="pill"
              className="h-11 px-6"
              onClick={() => openToolExternally(tool, "desktop")}
            >
              <Monitor /> Open desktop app
            </Button>
          ) : null}
        </div>

        <Link
          to="/library"
          className="mt-7 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Back to library
        </Link>
      </main>
    </div>
  );
}
