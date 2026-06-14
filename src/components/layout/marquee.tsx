import { cn } from "@/lib/utils/cn";

export function Marquee({
  items,
  className,
}: {
  items: string[];
  className?: string;
}) {
  const doubled = [...items, ...items];
  return (
    <div
      className={cn(
        "overflow-hidden border-b border-line bg-bg-2 text-ink-dim select-none",
        className
      )}
    >
      <div className="flex w-max animate-marquee whitespace-nowrap py-1.5">
        {doubled.map((it, i) => (
          <span
            key={i}
            className="mx-4 font-mono text-xs font-medium uppercase tracking-[0.14em]"
          >
            {it}
            <span className="ml-4 text-lime">•</span>
          </span>
        ))}
      </div>
    </div>
  );
}
