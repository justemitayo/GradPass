import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  ExternalLink,
  Layers,
  Minus,
  Monitor,
  Plus,
  Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { JsonLd } from "@/components/gradpass/json-ld";
import { LicenseBadge, ToolIcon } from "@/components/gradpass/tool-bits";
import { Button } from "@/components/ui/button";
import { courseTitle, getTool, tools } from "@/lib/gradpass-data";
import { openToolExternally } from "@/lib/launch-tool";
import { buildBreadcrumbJsonLd, buildSoftwareJsonLd } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useWorkspaceStore } from "@/stores/workspace-store";

export const Route = createFileRoute("/_portal/tools/$toolId")({
  loader: ({ params }) => {
    const tool = getTool(params.toolId);
    if (!tool) throw notFound();
    return tool;
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.name} — GradPass` : "Tool not found — GradPass";
    const description = loaderData?.summary ?? "This tool is not in the GradPass library.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  component: ToolPage,
  notFoundComponent: () => (
    <div className="glass rounded-3xl p-10 text-center">
      <h1 className="text-3xl font-semibold">That tool isn't in the library</h1>
      <p className="mt-2 text-muted-foreground">You can ask the department to add it.</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Button asChild variant="glass" size="pill">
          <Link to="/library">Back to library</Link>
        </Button>
        <Button asChild variant="glow" size="pill">
          <Link to="/requests">Request a tool</Link>
        </Button>
      </div>
    </div>
  ),
  errorComponent: ({ error }: ErrorComponentProps) => (
    <div className="glass rounded-3xl p-10 text-center">
      <h1 className="text-2xl font-semibold">This page didn't load</h1>
      <p className="mt-2 text-muted-foreground">
        {error instanceof Error ? error.message : "Please try again."}
      </p>
    </div>
  ),
});

function ToolPage() {
  const tool = Route.useLoaderData();
  const addItem = useWorkspaceStore((state) => state.addItem);
  const similar = tools.filter((t) => t.category === tool.category && t.id !== tool.id);

  const [selectedVariantId, setSelectedVariantId] = useState(tool.variants[0]?.id ?? "cloud");
  const activeVariant = tool.variants.find((v) => v.id === selectedVariantId) ?? tool.variants[0];
  const [hours, setHours] = useState(activeVariant?.defaultHours ?? 2);
  const [seats, setSeats] = useState(1);

  function handleSelectVariant(variantId: string) {
    setSelectedVariantId(variantId);
    const next = tool.variants.find((v) => v.id === variantId);
    if (next) {
      setHours(next.defaultHours);
      setSeats((prev) => Math.min(prev, next.maxSeats));
    }
  }

  function handleAddToQueue() {
    if (!activeVariant) return;
    const added = addItem({
      tool,
      variant: activeVariant,
      hours,
      seats,
    });
    if (!added) return;
    toast.success(`${tool.name} added to session queue`, {
      description: `${activeVariant.label} · ${added.hours}h · ${added.seats} seat${added.seats === 1 ? "" : "s"}`,
    });
  }

  return (
    <>
      <JsonLd data={buildSoftwareJsonLd(tool)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Library", item: "/library" },
          { name: tool.name, item: `/tools/${tool.id}` },
        ])}
      />

      <Link
        to="/library"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Library
      </Link>

      <section className="glass glass-sheen animate-rise rounded-[2rem] p-6 sm:p-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <ToolIcon tool={tool} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <LicenseBadge license={tool.license} />
              <span className="glass-chip rounded-full px-2.5 py-1 text-xs font-medium text-muted-foreground">
                v{tool.version}
              </span>
            </div>
            <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">{tool.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {tool.vendor} · {tool.category}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="glow" size="pill" className="h-12 px-7 text-base">
              <a
                href={tool.launchUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  toast.success(`Opening ${tool.name}`, {
                    description: `Redirecting to ${tool.launchLabel}`,
                  });
                }}
              >
                <ExternalLink /> Open web version
              </a>
            </Button>
            {tool.desktopScheme ? (
              <Button
                type="button"
                variant="glass"
                size="pill"
                className="h-12 px-6 text-base"
                onClick={() => openToolExternally(tool, "desktop")}
              >
                <Monitor /> Open desktop app
              </Button>
            ) : null}
          </div>
        </div>

        <p className="mt-6 max-w-2xl text-lg text-muted-foreground">{tool.summary}</p>

        {/* Access edition / variation selector */}
        <div className="mt-8 border-t border-border pt-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Choose access edition
          </h2>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {tool.variants.map((variant) => {
              const selected = variant.id === activeVariant?.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleSelectVariant(variant.id)}
                  className={cn(
                    "cursor-pointer rounded-2xl border p-4 text-left transition-all",
                    selected
                      ? "border-primary bg-accent/80 shadow-glass"
                      : "glass-chip hover:bg-glass-strong",
                  )}
                >
                  <span className="block font-semibold">{variant.label}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {variant.summary}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div className="glass-chip flex items-center gap-1 rounded-full p-1">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                className="rounded-full"
                disabled={hours <= 1}
                aria-label="Decrease hours"
                onClick={() => setHours((h) => Math.max(1, h - 1))}
              >
                <Minus />
              </Button>
              <span className="inline-flex min-w-16 items-center justify-center gap-1 text-xs font-semibold">
                <Clock className="size-3.5 text-muted-foreground" />
                {hours}h
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                className="rounded-full"
                disabled={hours >= 12}
                aria-label="Increase hours"
                onClick={() => setHours((h) => Math.min(12, h + 1))}
              >
                <Plus />
              </Button>
            </div>

            <div className="glass-chip flex items-center gap-1 rounded-full p-1">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                className="rounded-full"
                disabled={seats <= 1}
                aria-label="Decrease seats"
                onClick={() => setSeats((s) => Math.max(1, s - 1))}
              >
                <Minus />
              </Button>
              <span className="inline-flex min-w-16 items-center justify-center gap-1 text-xs font-semibold">
                <Users className="size-3.5 text-muted-foreground" />
                {seats} seat{seats === 1 ? "" : "s"}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                className="rounded-full"
                disabled={seats >= (activeVariant?.maxSeats ?? 4)}
                aria-label="Increase seats"
                onClick={() => setSeats((s) => Math.min(activeVariant?.maxSeats ?? 4, s + 1))}
              >
                <Plus />
              </Button>
            </div>

            <Button type="button" variant="glass" size="pill" onClick={handleAddToQueue}>
              <Layers /> Add to session queue
            </Button>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section className="glass rounded-3xl p-6">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <BookOpen className="size-5 text-primary" /> Guides for this tool
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            These also open beside your work once the tool is running.
          </p>
          <ul className="mt-4 space-y-3">
            {tool.guides.map((g) => (
              <li
                key={g.title}
                className="glass-chip grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl px-4 py-3"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{g.title}</span>
                  <span className="text-xs text-muted-foreground">{g.steps.length} steps</span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="size-3.5" /> {g.minutes} min
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-6">
          <section className="glass rounded-3xl p-6">
            <h2 className="text-xl font-semibold">Access</h2>
            {tool.seats ? (
              <>
                <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="size-4" />
                  {tool.seats.total - tool.seats.inUse} of {tool.seats.total} school seats free
                  right now
                </p>
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-primary-glow to-primary"
                    style={{ width: `${(tool.seats.inUse / tool.seats.total) * 100}%` }}
                  />
                </div>
              </>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                Free and open-source — no seat limit, and you can keep using it after you graduate.
              </p>
            )}
            {tool.courses.length > 0 ? (
              <>
                <h3 className="mt-5 text-sm font-semibold">Used in your courses</h3>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {tool.courses.map((c) => (
                    <li key={c} className="flex gap-2">
                      <span className="font-semibold">{c}</span>
                      <span className="text-muted-foreground">{courseTitle(c)}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </section>

          {similar.length > 0 ? (
            <section className="glass rounded-3xl p-6">
              <h2 className="text-xl font-semibold">Also in {tool.category}</h2>
              <ul className="mt-3 space-y-2">
                {similar.map((t) => (
                  <li key={t.id}>
                    <Link
                      to="/tools/$toolId"
                      params={{ toolId: t.id }}
                      className="glass-chip flex items-center gap-3 rounded-2xl p-2.5 pr-4 hover:bg-glass-strong"
                    >
                      <ToolIcon tool={t} size="sm" />
                      <span className="min-w-0 flex-1 truncate font-medium">{t.name}</span>
                      <LicenseBadge license={t.license} className="hidden sm:inline-flex" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </div>
    </>
  );
}
