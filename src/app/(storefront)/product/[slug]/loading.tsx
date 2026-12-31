import { Skeleton } from "@/components/ui/primitives";

export default function ProductLoading() {
  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
      <div className="lg:col-span-6">
        <Skeleton className="aspect-[4/5] w-full rounded-xl sm:rounded-2xl" />
      </div>
      <div className="lg:col-span-6 space-y-4 sm:space-y-5">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-9 sm:h-12 w-3/4" />
        <Skeleton className="h-20 sm:h-24 w-full" />
        <Skeleton className="h-52 sm:h-56 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-md" />
      </div>
    </div>
  );
}
