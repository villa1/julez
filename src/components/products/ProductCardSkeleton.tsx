import { Skeleton } from "@/components/ui/skeleton";

const ProductCardSkeleton = () => {
  return (
    <div className="bg-card rounded-xl sm:rounded-2xl overflow-hidden border border-border">
      {/* Image skeleton */}
      <Skeleton className="aspect-square w-full" />
      
      {/* Content skeleton */}
      <div className="p-2.5 sm:p-3 lg:p-5">
        <Skeleton className="h-2 sm:h-2.5 w-16 sm:w-20 mb-1.5 sm:mb-2" />
        <Skeleton className="h-3 sm:h-4 w-full mb-1" />
        <Skeleton className="h-3 sm:h-4 w-3/4" />
      </div>
    </div>
  );
};

export default ProductCardSkeleton;
