export function BrandLogo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1080 1080"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* 906 hex emblem: hex frame, 906 glyphs and the orange bench line */}
      <path
        d="M540 140L886 340V740L540 940L194 740V340Z"
        stroke="currentColor"
        strokeWidth="32"
        strokeLinejoin="round"
      />
      <g transform="translate(540 640) skewX(-8) scale(0.28 -0.28) translate(-965.0 0)" fill="currentColor">
        <path transform="translate(0 0)" d="M70 145Q276 130 360 130Q383 130 396.5 143.5Q410 157 410 180V270Q313 250 240 250H170Q102 250 61.0 291.0Q20 332 20 400V530Q20 621 66.0 665.5Q112 710 210 710H400Q498 710 544.0 665.5Q590 621 590 530V180Q590 82 544.0 36.0Q498 -10 400 -10Q263 -10 70 10ZM290 390Q347 390 410 400V510Q410 570 350 570H260Q200 570 200 510V425Q200 410 210.0 400.0Q220 390 235 390Z" />
        <path transform="translate(630 0)" d="M450 510Q450 570 390 570H280Q220 570 220 510V190Q220 130 280 130H390Q450 130 450 190ZM630 190Q630 85 582.5 37.5Q535 -10 430 -10H240Q135 -10 87.5 37.5Q40 85 40 190V510Q40 615 87.5 662.5Q135 710 240 710H430Q535 710 582.5 662.5Q630 615 630 510Z" />
        <path transform="translate(1300 0)" d="M230 710Q367 710 560 690V555Q505 558 466.5 560.5Q428 563 403.5 564.5Q379 566 355 568Q315 570 281 570Q220 570 220 520V430Q317 450 390 450H460Q528 450 569.0 409.0Q610 368 610 300V170Q610 79 564.0 34.5Q518 -10 420 -10H230Q132 -10 86.0 34.5Q40 79 40 170V520Q40 618 86.0 664.0Q132 710 230 710ZM340 310Q302 310 270.5 306.0Q239 302 220 300V190Q220 130 280 130H370Q430 130 430 190V275Q430 290 420.0 300.0Q410 310 395 310Z" />
      </g>
      <path d="M430 725H630L616 747H416Z" fill="#FF6A2B" />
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
