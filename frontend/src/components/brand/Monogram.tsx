export function Monogram({
  size = 28,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.35"
      />
      <text
        x="32"
        y="46"
        textAnchor="middle"
        fontFamily="'Cormorant Garamond', Georgia, serif"
        fontSize="42"
        fontWeight="300"
        fill="currentColor"
      >
        R
      </text>
    </svg>
  );
}
