import { cn } from "@/lib/utils/cn";

/**
 * Branded full-area loading state shown during route transitions (via the
 * loading.tsx files). The "26" pitch badge bobs inside spinning lime/gold rings
 * over the chalk-grid texture — consistent with the site header.
 */
export function PageLoader({
  label = "Se încarcă",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative grid min-h-[70vh] place-items-center overflow-hidden px-4",
        className
      )}
    >
      <div className="chalk-grid pointer-events-none absolute inset-0 opacity-[0.18]" />

      <div className="relative flex flex-col items-center gap-7">
        {/* spinning rings around the badge */}
        <div className="relative grid h-28 w-28 place-items-center">
          <span className="absolute inset-0 animate-spin rounded-full border-2 border-line-strong/60 border-t-lime [animation-duration:0.9s]" />
          <span className="absolute inset-[0.4rem] animate-spin rounded-full border border-transparent border-b-amber/70 [animation-direction:reverse] [animation-duration:1.6s]" />
          <span className="grid h-16 w-16 animate-[loader-bob_1.8s_ease-in-out_infinite] place-items-center bg-lime text-on-lime shadow-hard clip-notch">
            <span className="font-display text-3xl font-black leading-none tabular">
              26
            </span>
          </span>
        </div>

        {/* wordmark */}
        <div className="text-center">
          <p className="font-display text-2xl font-black uppercase leading-none tracking-tight sm:text-3xl">
            Cupa Mondială <span className="text-lime">2026</span>
          </p>
          <p className="mt-2 flex items-center justify-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.3em] text-ink-dim">
            {label}
            <span className="inline-flex gap-1">
              <span className="h-1 w-1 animate-pulse bg-lime" />
              <span className="h-1 w-1 animate-pulse bg-lime [animation-delay:180ms]" />
              <span className="h-1 w-1 animate-pulse bg-lime [animation-delay:360ms]" />
            </span>
          </p>
        </div>

        {/* indeterminate sweep */}
        <div className="h-0.5 w-44 overflow-hidden bg-line">
          <div className="h-full w-1/3 animate-[loader-sweep_1.1s_ease-in-out_infinite] bg-lime" />
        </div>
      </div>
    </div>
  );
}
