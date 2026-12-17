import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';

const ProductCardSkeleton = () => (
  <Card className="flex h-full flex-col overflow-hidden rounded-[20px]">
    <Skeleton className="aspect-[4/3] w-full" />
    <CardContent className="p-4 flex flex-col flex-1">
      <Skeleton className="mb-2 h-5 w-3/4" />
      <Skeleton className="mb-2 h-4 w-full" />
      <Skeleton className="mb-3 h-5 w-1/3" />
      <div className="mt-auto flex gap-2">
        <Skeleton className="h-8 flex-1" />
        <Skeleton className="h-8 w-10" />
      </div>
    </CardContent>
  </Card>
);

export default ProductCardSkeleton;
