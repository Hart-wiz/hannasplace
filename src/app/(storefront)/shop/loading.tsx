import { Skeleton } from "@/components/ui/primitives";

export default function ShopLoading() {
  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
      <Skeleton className="h-10 sm:h-12 w-56 sm:w-72" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="hidden lg:block lg:col-span-3 space-y-4">
          <Skeleton className="h-[520px] w-full rounded-xl" />
        </div>
        <div className="lg:col-span-9 grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-2.5 sm:space-y-3">
              <Skeleton className="aspect-[4/5] w-full rounded-xl" />
              <Skeleton className="h-4 sm:h-5 w-3/4" />
              <Skeleton className="h-3.5 sm:h-4 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
