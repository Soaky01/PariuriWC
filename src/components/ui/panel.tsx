import Link from "next/link";
import { cn } from "@/lib/utils/cn";

/** Notched programme panel. */
export function Panel({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "border border-line-strong bg-surface clip-notch",
        className
      )}
    >
      {children}
    </div>
  );
}

/** Section heading with a chalk rule and optional "see all" link. */
export function SectionHeading({
  kicker,
  title,
  href,
  hrefLabel = "Vezi tot",
  className,
}: {
  kicker?: string;
  title: string;
  href?: string;
  hrefLabel?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex items-end justify-between gap-4", className)}>
      <div>
        {kicker && (
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.28em] text-lime">
            {kicker}
          </p>
        )}
        <h2 className="font-display text-3xl font-black uppercase leading-[0.95] tracking-tight sm:text-4xl">
          {title}
        </h2>
      </div>
      {href && (
        <Link
          href={href}
          className="shrink-0 font-display text-base font-bold uppercase tracking-wide text-ink-dim underline-offset-4 hover:text-lime hover:underline"
        >
          {hrefLabel} →
        </Link>
      )}
    </div>
  );
}

/** Notched button-link with hard shadow. */
export function ButtonLink({
  href,
  children,
  variant = "solid",
  className,
}: {
  href: string;
  children: React.ReactNode;
  variant?: "solid" | "outline";
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center justify-center px-5 py-2.5 font-display text-lg font-bold uppercase tracking-wide transition-transform clip-notch shadow-hard hover:-translate-x-0.5 hover:-translate-y-0.5",
        variant === "solid"
          ? "bg-lime text-on-lime"
          : "border border-line-strong bg-surface text-ink hover:border-lime",
        className
      )}
    >
      {children}
    </Link>
  );
}
