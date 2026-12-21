export default function RoupaCardSkeleton() {
  return (
    <div className="flex h-full flex-col">
      <div className="skeleton aspect-[3/4] w-full" />
      <div className="pt-4">
        <div className="skeleton h-5 w-3/4" />
        <div className="skeleton mt-2 h-4 w-1/2" />
        <div className="skeleton mt-3 h-4 w-1/3" />
      </div>
    </div>
  );
}
