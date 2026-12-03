import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';

const ProductCardSkeleton = () => (
  <Card className="overflow-hidden h-full flex flex-col">
    <Skeleton className="aspect-square w-full" />
    <CardContent className="p-4 flex flex-col flex-1">
      <Skeleton className="h-5 w-3/4 mb-2" />
      <Skeleton className="h-4 w-full mb-2" />
      <Skeleton className="h-5 w-1/3 mb-3" />
      <div className="mt-auto flex gap-2">
        <Skeleton className="h-8 flex-1" />
        <Skeleton className="h-8 w-10" />
      </div>
    </CardContent>
  </Card>
);

export default ProductCardSkeleton;
