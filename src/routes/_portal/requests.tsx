import { createFileRoute } from "@tanstack/react-router";
import { ChevronUp, Loader2, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { PageHeader, StatusBadge } from "@/components/gradpass/tool-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateRequestMutation,
  useRequestsQuery,
  useToggleRequestVoteMutation,
} from "@/hooks/use-gradpass-queries";
import { courses } from "@/lib/gradpass-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_portal/requests")({
  head: () => ({
    meta: [
      { title: "Request a tool — GradPass" },
      {
        name: "description",
        content:
          "Ask your department for software that isn't in the library yet, and back requests from other students.",
      },
      { property: "og:title", content: "Request a tool — GradPass" },
      {
        property: "og:description",
        content:
          "Ask your department for software that isn't in the library yet, and back requests from other students.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Requests,
});

function Requests() {
  const { data, isLoading } = useRequestsQuery();
  const createRequest = useCreateRequestMutation();
  const toggleVote = useToggleRequestVoteMutation();

  const [tool, setTool] = useState("");
  const [course, setCourse] = useState("");
  const [reason, setReason] = useState("");

  const sorted = data?.requests ?? [];
  const voted = data?.votedIds ?? [];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const name = tool.trim();
    if (!name || !course) {
      toast.error("Add the tool's name and pick the course it's for.");
      return;
    }
    try {
      await createRequest.mutateAsync({
        tool: name,
        course,
        reason: reason.trim(),
      });
      setTool("");
      setCourse("");
      setReason("");
      toast.success(`${name} added — other students can now back it.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit request.");
    }
  }

  return (
    <>
      <PageHeader eyebrow="Missing something?" title="Request a tool">
        Departments buy licenses when they can see real demand. Add what your course needs, or back
        a request that's already here.
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <form
          onSubmit={submit}
          className="glass glass-sheen h-fit space-y-4 rounded-[2rem] p-6 sm:p-8"
        >
          <h2 className="text-2xl font-semibold">New request</h2>
          <div className="space-y-2">
            <Label htmlFor="tool">Software name</Label>
            <Input
              id="tool"
              value={tool}
              onChange={(e) => setTool(e.target.value)}
              placeholder="e.g. Autodesk Revit"
              maxLength={80}
              className="glass-chip h-11 rounded-2xl px-4"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="course">Which course is it for?</Label>
            <Select value={course} onValueChange={setCourse}>
              <SelectTrigger id="course" className="glass-chip h-11 rounded-2xl px-4">
                <SelectValue placeholder="Choose a course" />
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
            <Label htmlFor="reason">Why do you need it?</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="What assignment needs it, and what are people using instead?"
              maxLength={400}
              className="glass-chip min-h-28 rounded-2xl px-4 py-3"
            />
          </div>
          <Button
            type="submit"
            variant="glow"
            size="pill"
            className="w-full"
            disabled={createRequest.isPending}
          >
            {createRequest.isPending ? (
              <>
                <Loader2 className="animate-spin" /> Sending…
              </>
            ) : (
              <>
                <Send /> Send to department
              </>
            )}
          </Button>
        </form>

        <section aria-labelledby="open-requests" className="glass rounded-[2rem] p-5 sm:p-7">
          <h2 id="open-requests" className="text-2xl font-semibold">
            What students are asking for
          </h2>
          {isLoading ? (
            <div className="mt-5 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-24 rounded-3xl" />
              ))}
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {sorted.map((r) => {
                const mine = voted.includes(r.id);
                return (
                  <li
                    key={r.id}
                    className="glass-chip grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-3xl p-4"
                  >
                    <button
                      type="button"
                      aria-pressed={mine}
                      aria-label={`I need ${r.tool} too`}
                      onClick={() => toggleVote.mutate(r.id)}
                      className={cn(
                        "flex h-16 w-14 cursor-pointer flex-col items-center justify-center rounded-2xl border border-glass-border text-sm font-bold transition-colors",
                        mine
                          ? "bg-primary text-primary-foreground shadow-glow"
                          : "bg-glass hover:bg-glass-strong",
                      )}
                    >
                      <ChevronUp className="size-4" />
                      {r.votes}
                    </button>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-sans text-base font-semibold tracking-normal">
                          {r.tool}
                        </h3>
                        <StatusBadge status={r.status} />
                      </div>
                      <p className="text-xs font-medium text-muted-foreground">{r.course}</p>
                      <p className="mt-1.5 text-sm text-muted-foreground">{r.reason}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
