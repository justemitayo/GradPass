import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-primary-glow to-primary text-primary-foreground shadow-glow",
        className,
      )}
    >
      <svg viewBox="0 0 64 64" className="size-[70%]" fill="none" aria-hidden>
        <path
          d="M43 26a13 13 0 1 0 2 13H33"
          stroke="currentColor"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="font-display text-lg font-semibold tracking-tight">GradPass</span>
    </span>
  );
}
