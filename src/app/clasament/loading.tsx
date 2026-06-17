import { Skeleton, SkeletonRows } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="border-b border-line-strong pb-6">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="mt-3 h-16 w-72" />
        <Skeleton className="mt-3 h-4 w-64" />
      </div>
      <div className="mt-8 flex gap-2">
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-9 w-24" />
      </div>
      <div className="mt-5">
        <SkeletonRows count={10} />
      </div>
    </div>
  );
}
