export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`font-editorial inline-block select-none font-normal uppercase tracking-[0.22em] text-[#1C1B1A] ${className}`}
    >
      REVEST
    </span>
  );
}
