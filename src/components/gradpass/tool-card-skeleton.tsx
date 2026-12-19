import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function ToolCardSkeleton({ className }: { className?: string }) {
  return (
    <li aria-hidden className={cn("glass flex flex-col rounded-3xl p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <Skeleton className="size-14 rounded-2xl" />
        <Skeleton className="h-6 w-28 rounded-full" />
      </div>
      <Skeleton className="mt-4 h-6 w-2/5 rounded-lg" />
      <Skeleton className="mt-2 h-3.5 w-3/5 rounded-lg" />
      <div className="mt-4 space-y-2">
        <Skeleton className="h-3.5 w-full rounded-lg" />
        <Skeleton className="h-3.5 w-4/5 rounded-lg" />
      </div>
      <div className="mt-6 flex items-center justify-between gap-3">
        <Skeleton className="h-3.5 w-24 rounded-lg" />
        <div className="flex items-center gap-2">
          <Skeleton className="size-9 rounded-full" />
          <Skeleton className="h-9 w-24 rounded-full" />
        </div>
      </div>
    </li>
  );
}

export function StatCardSkeleton() {
  return (
    <li aria-hidden className="glass rounded-3xl p-5">
      <Skeleton className="size-5 rounded-md" />
      <Skeleton className="mt-4 h-8 w-20 rounded-lg" />
      <Skeleton className="mt-2 h-4 w-32 rounded-lg" />
    </li>
  );
}

export function ProjectSectionSkeleton() {
  return (
    <div aria-hidden className="glass rounded-[2rem] p-5 sm:p-7">
      <div className="flex items-center gap-3">
        <Skeleton className="size-11 rounded-2xl" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-28 rounded-lg" />
          <Skeleton className="h-4 w-44 rounded-lg" />
        </div>
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <Skeleton className="h-28 rounded-3xl" />
        <Skeleton className="h-28 rounded-3xl" />
      </div>
    </div>
  );
}
