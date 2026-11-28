export const PageLoader = () => (
  <div className="flex min-h-[55vh] items-center justify-center">
    <div className="h-11 w-11 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" />
  </div>
);

export const CardSkeleton = () => (
  <div className="card">
    <div className="aspect-[4/3] skeleton !rounded-none" />
    <div className="space-y-3 p-4">
      <div className="h-5 w-1/3 skeleton" /><div className="h-4 w-3/4 skeleton" /><div className="h-3 w-1/2 skeleton" />
    </div>
  </div>
);

export const GridSkeleton = ({ n = 8, cols = 'lg:grid-cols-4' }) => (
  <div className={`grid grid-cols-1 gap-5 sm:grid-cols-2 ${cols}`}>
    {Array.from({ length: n }).map((_, i) => <CardSkeleton key={i} />)}
  </div>
);