import { createFileRoute } from "@tanstack/react-router";
import { Activity, Armchair, MessageSquarePlus, Users } from "lucide-react";
import { useState } from "react";

import { PageHeader, ToolIcon } from "@/components/gradpass/tool-bits";
import { StatCardSkeleton } from "@/components/gradpass/tool-card-skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAdminOverviewQuery } from "@/hooks/use-gradpass-queries";
import { getTool, tools } from "@/lib/gradpass-data";

export const Route = createFileRoute("/_portal/admin")({
  head: () => ({
    meta: [
      { title: "Department admin — GradPass" },
      {
        name: "description",
        content:
          "See which students used which software and when, how many seats are in use, and what students are asking for.",
      },
      { property: "og:title", content: "Department admin — GradPass" },
      {
        property: "og:description",
        content:
          "See which students used which software and when, how many seats are in use, and what students are asking for.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Admin,
});

function hours(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function Admin() {
  const [toolFilter, setToolFilter] = useState("all");
  const { data, isLoading } = useAdminOverviewQuery();

  const stats = data
    ? [
        { icon: Users, label: "Students active this week", value: String(data.activeStudents) },
        {
          icon: Activity,
          label: "Sessions this week",
          value: data.weeklySessions.toLocaleString(),
        },
        {
          icon: Armchair,
          label: "Licensed seats in use",
          value: `${data.seatsInUse} / ${data.seatsTotal}`,
        },
        {
          icon: MessageSquarePlus,
          label: "Open tool requests",
          value: String(data.openRequests),
        },
      ]
    : [];

  const rows = (data?.sessions ?? []).filter(
    (s) => toolFilter === "all" || s.toolId === toolFilter,
  );
  const members = data?.groupParticipation.members ?? [];
  const topMinutes = Math.max(...members.map((m) => m.minutes), 1);

  return (
    <>
      <PageHeader eyebrow="Department view · Civil Engineering" title="Who used what, and when">
        A plain record of software use — for planning license renewals and checking that group work
        is shared fairly.
      </PageHeader>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
          : stats.map((s) => (
              <li key={s.label} className="glass rounded-3xl p-5">
                <s.icon className="size-5 text-primary" />
                <p className="mt-4 font-display text-3xl font-semibold tracking-tight">{s.value}</p>
                <p className="text-sm text-muted-foreground">{s.label}</p>
              </li>
            ))}
      </ul>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="glass rounded-[2rem] p-5 sm:p-7">
          <h2 className="text-2xl font-semibold">License seats right now</h2>
          {isLoading ? (
            <div className="mt-5 space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12 rounded-2xl" />
              ))}
            </div>
          ) : (
            <ul className="mt-5 space-y-4">
              {(data?.licensedTools ?? []).map((t) => {
                const seats = t.seats;
                if (!seats) return null;
                const pct = Math.round((seats.inUse / seats.total) * 100);
                return (
                  <li key={t.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                    <ToolIcon tool={t} size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="truncate font-semibold">{t.name}</span>
                        <span className="shrink-0 text-muted-foreground">
                          {seats.inUse} of {seats.total} · {pct}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-linear-to-r from-primary-glow to-primary"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="space-y-6">
          <section className="glass rounded-[2rem] p-5 sm:p-7">
            <h2 className="text-2xl font-semibold">Group participation</h2>
            {data ? (
              <p className="mt-1 text-sm text-muted-foreground">
                {data.groupParticipation.course} · {data.groupParticipation.group} ·{" "}
                {data.groupParticipation.assignment}
              </p>
            ) : (
              <Skeleton className="mt-2 h-4 w-64 rounded-lg" />
            )}
            <ul className="mt-5 space-y-3">
              {members.map((m) => (
                <li key={m.name}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="truncate font-semibold">{m.name}</span>
                    <span className="shrink-0 text-muted-foreground">
                      {m.sessions === 0
                        ? "No sessions yet"
                        : `${hours(m.minutes)} · ${m.sessions} sessions`}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-linear-to-r from-tint-mint to-open-foreground"
                      style={{ width: `${(m.minutes / topMinutes) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="glass rounded-[2rem] p-5 sm:p-7">
            <h2 className="text-2xl font-semibold">Most requested tools</h2>
            <ol className="mt-4 space-y-2">
              {(data?.topRequests ?? []).slice(0, 5).map((r, i) => (
                <li
                  key={r.id}
                  className="glass-chip grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl px-4 py-2.5 text-sm"
                >
                  <span className="font-display font-bold text-primary">{i + 1}</span>
                  <span className="truncate font-semibold">
                    {r.tool} <span className="font-normal text-muted-foreground">· {r.course}</span>
                  </span>
                  <span className="text-muted-foreground">{r.votes} students</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>

      <section className="glass mt-6 rounded-[2rem] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold">Recent sessions</h2>
          <Select value={toolFilter} onValueChange={setToolFilter}>
            <SelectTrigger
              aria-label="Filter by software"
              className="glass-chip h-10 w-52 rounded-full px-4"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              <SelectItem value="all">All software</SelectItem>
              {tools.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="mt-4 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Software</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Started</TableHead>
                <TableHead className="text-right">Time spent</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                    Loading recent sessions…
                  </TableCell>
                </TableRow>
              ) : rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                    No sessions for this software in the last two days.
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium whitespace-nowrap">{s.student}</TableCell>
                    <TableCell className="whitespace-nowrap">{getTool(s.toolId)?.name}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {s.course}
                      {s.group ? <span className="text-muted-foreground"> · {s.group}</span> : null}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {s.started}
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      {hours(s.minutes)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </section>
    </>
  );
}
