export function ProductSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-7 md:gap-y-14 lg:grid-cols-3 lg:gap-x-8"
      aria-busy="true"
      aria-label="Carregando peças"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="space-y-3.5">
          <div className="revest-skeleton aspect-[3/4] w-full" />
          <div className="space-y-2">
            <div className="revest-skeleton h-3.5 w-3/4" />
            <div className="revest-skeleton h-3 w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );
}
