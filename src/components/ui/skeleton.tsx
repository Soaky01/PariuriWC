import { cn } from "@/lib/utils/cn";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} aria-hidden />;
}

/** A vertical stack of placeholder rows, used by route loading states. */
export function SkeletonRows({ count = 8, className }: { count?: number; className?: string }) {
  return (
    <div className={cn("divide-y divide-line border border-line-strong bg-surface clip-notch", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3">
          <Skeleton className="h-6 w-6 shrink-0" />
          <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
          <Skeleton className="h-5 flex-1" />
          <Skeleton className="h-6 w-10 shrink-0" />
        </div>
      ))}
    </div>
  );
}
