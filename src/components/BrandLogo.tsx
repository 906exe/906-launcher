export function BrandLogo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 34 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* 906 wordmark with the crimson bench line underneath */}
      <text
        x="17"
        y="16.6"
        textAnchor="middle"
        fill="currentColor"
        fontFamily="Inter, 'Segoe UI', system-ui, sans-serif"
        fontWeight="900"
        fontSize="14"
        letterSpacing="-0.9"
      >
        906
      </text>
      <rect x="6.5" y="19.2" width="21" height="2.6" rx="1.3" fill="#e02438" />
    </svg>
  );
}

/**
 * Sleek modern Instant Replay / Clip aperture icon:
 * geometric replay arc with arrowhead framing a rounded play triangle.
 */
export function ClipIcon({
  className = "w-[18px] h-[18px]",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20.2 12.2a8.2 8.2 0 1 1-2.55-5.95L19.6 8.2"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.2 4.6V8.4H16.4"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.35 8.85L15.65 12L10.35 15.15V8.85Z"
        fill="currentColor"
      />
    </svg>
  );
}
