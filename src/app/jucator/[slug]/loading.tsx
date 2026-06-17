import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Skeleton className="h-3 w-28" />
      <Skeleton className="mt-4 h-56 w-full clip-notch" />
      <Skeleton className="mt-10 h-4 w-40" />
      <Skeleton className="mt-5 h-80 w-full clip-notch" />
    </div>
  );
}
