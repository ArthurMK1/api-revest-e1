export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`font-editorial inline-block select-none font-light uppercase tracking-[0.28em] ${className}`}
    >
      REVEST
    </span>
  );
}
