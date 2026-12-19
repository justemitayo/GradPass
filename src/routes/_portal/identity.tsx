import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  BadgeCheck,
  Clock,
  Copy,
  ExternalLink,
  History,
  LogOut,
  ShieldCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { LogoMark } from "@/components/gradpass/logo";
import { PageHeader, StatusBadge } from "@/components/gradpass/tool-bits";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  useOrdersQuery,
  usePortalsQuery,
  useTogglePortalMutation,
} from "@/hooks/use-gradpass-queries";
import { student } from "@/lib/gradpass-data";
import { useAuthStore } from "@/stores/auth-store";

export const Route = createFileRoute("/_portal/identity")({
  head: () => ({
    meta: [
      { title: "My GradPass ID — GradPass" },
      {
        name: "description",
        content: "Your verified school identity, connected portals, and reservation history.",
      },
      { property: "og:title", content: "My GradPass ID — GradPass" },
      {
        property: "og:description",
        content: "Your verified school identity, connected portals, and reservation history.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Identity,
});

function Identity() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user) ?? student;
  const clearSession = useAuthStore((state) => state.clearSession);

  const { data: portals = [], isLoading: portalsLoading } = usePortalsQuery();
  const togglePortal = useTogglePortalMutation();
  const { data: orders = [], isLoading: ordersLoading } = useOrdersQuery();

  function handleSignOut() {
    clearSession();
    toast.success("Signed out");
    void navigate({ to: "/login" });
  }

  return (
    <>
      <PageHeader eyebrow="Verified once, accepted everywhere" title="My GradPass ID">
        Research databases and student offers keep asking for a school email. This is yours —
        already checked, alongside your connected portals and session reservation history.
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-6">
          <section
            aria-label="Student pass"
            className="glass-strong glass-sheen animate-rise rounded-[2rem] p-6 sm:p-8"
          >
            <div className="flex items-center justify-between gap-2">
              <LogoMark />
              {user.emailVerified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-open px-2.5 py-1 text-xs font-semibold text-open-foreground">
                  <BadgeCheck className="size-3.5" /> Verified student
                </span>
              ) : (
                <Link
                  to="/verify-email"
                  search={{ email: user.email }}
                  className="inline-flex items-center gap-1 rounded-full bg-licensed px-2.5 py-1 text-xs font-semibold text-licensed-foreground hover:underline"
                >
                  Verify email
                </Link>
              )}
            </div>
            <p className="mt-10 font-display text-3xl font-semibold tracking-tight">{user.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {user.department} · {user.level}
            </p>
            <dl className="mt-8 grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">School</dt>
                <dd className="font-semibold">{user.school}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Student ID</dt>
                <dd className="font-semibold">{user.studentId}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-muted-foreground">School email</dt>
                <dd className="truncate font-semibold">{user.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Valid until</dt>
                <dd className="font-semibold">{user.validUntil}</dd>
              </div>
            </dl>
            <div className="mt-7 flex flex-col gap-2 sm:flex-row">
              <Button
                variant="glass"
                size="pill"
                className="flex-1"
                onClick={() => {
                  void navigator.clipboard?.writeText(user.email);
                  toast.success("School email copied");
                }}
              >
                <Copy /> Copy school email
              </Button>
              <Button
                variant="ghost"
                size="pill"
                className="text-muted-foreground hover:text-destructive"
                onClick={handleSignOut}
              >
                <LogOut /> Sign out
              </Button>
            </div>
          </section>

          <p className="glass-chip flex gap-3 rounded-3xl p-4 text-sm text-muted-foreground">
            <ShieldCheck className="size-5 shrink-0 text-primary" />
            Portals only learn that you're a current student at {user.school}. Your grades and
            software activity stay with GradPass.
          </p>
        </div>

        <section aria-labelledby="portals" className="glass rounded-[2rem] p-5 sm:p-7">
          <h2 id="portals" className="text-2xl font-semibold">
            Where your ID works
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Switch on a portal to sign in there with your school identity.
          </p>
          {portalsLoading ? (
            <div className="mt-5 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-16 rounded-3xl" />
              ))}
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {portals.map((p) => (
                <li
                  key={p.id}
                  className="glass-chip grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-3xl p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{p.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {p.kind} · {p.connected ? "Signed in with your school ID" : "Not connected"}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    {p.connected ? (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="rounded-full"
                        aria-label={`Open ${p.name}`}
                        onClick={() => toast(`${p.name} would open here, already signed in.`)}
                      >
                        <ExternalLink />
                      </Button>
                    ) : null}
                    <Switch
                      checked={p.connected}
                      aria-label={`Use my school ID on ${p.name}`}
                      onCheckedChange={(v) => togglePortal.mutate({ id: p.id, connected: v })}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Reservation / order history */}
      <section aria-labelledby="history" className="glass mt-6 rounded-[2rem] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="history" className="flex items-center gap-2 text-2xl font-semibold">
              <History className="size-5 text-primary" /> Reservation history
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Every session block and student license activation submitted through your queue.
            </p>
          </div>
          <Button asChild variant="glass" size="pill">
            <Link to="/workspace">Open session queue</Link>
          </Button>
        </div>

        {ordersLoading ? (
          <div className="mt-5 space-y-3">
            <Skeleton className="h-24 rounded-3xl" />
            <Skeleton className="h-24 rounded-3xl" />
          </div>
        ) : orders.length === 0 ? (
          <p className="mt-5 rounded-3xl bg-muted/40 p-6 text-center text-sm text-muted-foreground">
            No reservations yet. Queue a tool from the library to reserve your first block.
          </p>
        ) : (
          <ul className="mt-5 space-y-3">
            {orders.map((order) => (
              <li key={order.id} className="glass-chip rounded-3xl p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-semibold">{order.reference}</span>
                    <StatusBadge status={order.status} />
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {order.course} · {order.createdAt}
                  </span>
                </div>

                <ul className="mt-3 flex flex-wrap gap-2">
                  {order.items.map((item) => (
                    <li
                      key={`${order.id}-${item.toolId}-${item.variantLabel}`}
                      className="rounded-full bg-background/60 px-3 py-1 text-xs font-medium"
                    >
                      {item.toolName} · {item.variantLabel} ({item.hours}h, {item.seats} seat
                      {item.seats === 1 ? "" : "s"})
                    </li>
                  ))}
                </ul>

                {order.note ? (
                  <p className="mt-2.5 text-xs text-muted-foreground">{order.note}</p>
                ) : null}

                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" /> {order.totalHours} total hours
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="size-3.5" /> {order.totalSeats} seat
                    {order.totalSeats === 1 ? "" : "s"}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
