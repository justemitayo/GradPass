import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Clock, Layers, Loader2, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { PageHeader, StatusBadge } from "@/components/gradpass/tool-bits";
import { WorkspaceItemCard } from "@/components/gradpass/workspace-item-card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCreateOrderMutation } from "@/hooks/use-gradpass-queries";
import { courses, getTool, type ReservationOrder } from "@/lib/gradpass-data";
import { selectTotalHours, selectTotalSeats, useWorkspaceStore } from "@/stores/workspace-store";

const title = "Session queue — GradPass";
const description =
  "Review queued software sessions, adjust seat counts or hours, and submit your reservation.";

export const Route = createFileRoute("/_portal/workspace")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: WorkspacePage,
});

function WorkspacePage() {
  const items = useWorkspaceStore((state) => state.items);
  const totalHours = useWorkspaceStore(selectTotalHours);
  const totalSeats = useWorkspaceStore(selectTotalSeats);
  const updateHours = useWorkspaceStore((state) => state.updateHours);
  const updateSeats = useWorkspaceStore((state) => state.updateSeats);
  const removeItem = useWorkspaceStore((state) => state.removeItem);
  const clearWorkspace = useWorkspaceStore((state) => state.clearWorkspace);

  const [course, setCourse] = useState(courses[0]?.code ?? "CVE 301");
  const [note, setNote] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<ReservationOrder | null>(null);

  const createOrder = useCreateOrderMutation();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const orderItems = items
      .map((item) => {
        const tool = getTool(item.toolId);
        if (!tool) return null;
        return {
          toolId: item.toolId,
          toolName: tool.name,
          variantLabel: item.variantLabel,
          mode: item.mode,
          hours: item.hours,
          seats: item.seats,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    try {
      const order = await createOrder.mutateAsync({
        course,
        note: note.trim() || undefined,
        items: orderItems,
      });
      clearWorkspace();
      setNote("");
      setConfirmedOrder(order);
      toast.success(`Reservation ${order.reference} confirmed`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit your reservation.");
    }
  }

  return (
    <>
      <PageHeader eyebrow="Workspace queue" title="Reserve your software sessions">
        Bundle licensed tools, choose browser sessions or local student keys, adjust hours or team
        seats, and confirm everything in one step.
      </PageHeader>

      {confirmedOrder ? (
        <section className="glass glass-sheen animate-rise rounded-[2rem] p-8 text-center sm:p-10">
          <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-open text-open-foreground">
            <CheckCircle2 className="size-7" />
          </span>
          <h2 className="mt-4 text-3xl font-semibold">Reservation confirmed</h2>
          <p className="mt-2 text-muted-foreground">
            Reference <strong className="text-foreground">{confirmedOrder.reference}</strong> for{" "}
            {confirmedOrder.course} · {confirmedOrder.totalHours}h across{" "}
            {confirmedOrder.totalSeats} seat{confirmedOrder.totalSeats === 1 ? "" : "s"}.
          </p>
          <div className="mt-4 flex justify-center">
            <StatusBadge status={confirmedOrder.status} />
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild variant="glow" size="pill">
              <Link to="/identity">
                View reservation history <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="glass" size="pill">
              <Link to="/library">Back to library</Link>
            </Button>
          </div>
        </section>
      ) : items.length === 0 ? (
        <section className="glass rounded-[2rem] p-10 text-center">
          <span className="glass-chip mx-auto inline-flex size-14 items-center justify-center rounded-2xl text-primary">
            <Layers className="size-6" />
          </span>
          <h2 className="mt-4 text-2xl font-semibold">Your session queue is empty</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Add any tool from the library (or pick an edition on its details page) to reserve hours
            and group lab seats.
          </p>
          <Button asChild variant="glow" size="pill" className="mt-6">
            <Link to="/library">
              Browse software library <ArrowRight />
            </Link>
          </Button>
        </section>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
          <section aria-labelledby="queued-tools" className="glass rounded-[2rem] p-5 sm:p-7">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 id="queued-tools" className="text-2xl font-semibold">
                Queued tools ({items.length})
              </h2>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="rounded-full text-muted-foreground hover:text-destructive"
                onClick={() => {
                  clearWorkspace();
                  toast("Queue cleared");
                }}
              >
                <Trash2 /> Clear all
              </Button>
            </div>

            <ul className="space-y-3">
              {items.map((item) => {
                const tool = getTool(item.toolId);
                if (!tool) return null;
                return (
                  <WorkspaceItemCard
                    key={item.key}
                    item={item}
                    tool={tool}
                    onUpdateHours={updateHours}
                    onUpdateSeats={updateSeats}
                    onRemove={(key) => {
                      removeItem(key);
                      toast(`${tool.name} removed from queue`);
                    }}
                  />
                );
              })}
            </ul>
          </section>

          <form
            onSubmit={handleSubmit}
            className="glass glass-sheen h-fit space-y-5 rounded-[2rem] p-6 sm:p-7"
          >
            <h2 className="text-2xl font-semibold">Reservation summary</h2>

            <dl className="glass-chip space-y-2.5 rounded-2xl p-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Tools selected</dt>
                <dd className="font-semibold">{items.length}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="size-3.5" /> Total session hours
                </dt>
                <dd className="font-semibold">{totalHours} hours</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <Users className="size-3.5" /> Reserved seats
                </dt>
                <dd className="font-semibold">{totalSeats}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2.5">
                <dt className="font-semibold">Student cost</dt>
                <dd className="font-semibold text-open-foreground">Included (school license)</dd>
              </div>
            </dl>

            <div className="space-y-2">
              <Label htmlFor="res-course">Course folder</Label>
              <Select value={course} onValueChange={setCourse}>
                <SelectTrigger id="res-course" className="glass-chip h-11 rounded-2xl px-4">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {courses.map((c) => (
                    <SelectItem key={c.code} value={c.code}>
                      {c.code} — {c.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="res-note">Assignment or team note (optional)</Label>
              <Textarea
                id="res-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Group 4 truss load calculations"
                maxLength={240}
                className="glass-chip min-h-24 rounded-2xl px-4 py-3"
              />
            </div>

            <Button
              type="submit"
              variant="glow"
              size="pill"
              className="h-12 w-full text-base"
              disabled={createOrder.isPending}
            >
              {createOrder.isPending ? (
                <>
                  <Loader2 className="animate-spin" /> Confirming…
                </>
              ) : (
                <>
                  Confirm reservation <ArrowRight />
                </>
              )}
            </Button>
          </form>
        </div>
      )}
    </>
  );
}
