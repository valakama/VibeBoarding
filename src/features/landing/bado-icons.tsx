const BADO_ANIMATION_CSS = `
  .bado-svg .bado-root,
  .bado-svg .bado-eye,
  .bado-svg .bado-pupil,
  .bado-svg .bado-shadow { transform-box: fill-box; }
  .bado-svg .bado-root { transform-origin: 50% 100%; }
  .bado-svg .bado-eye { transform-origin: 50% 50%; animation: bado-blink 4.6s infinite; }
  .bado-svg .bado-shadow { transform-origin: 50% 50%; }
  .bado-svg.bado-idle .bado-root { animation: bado-sway 4.2s infinite cubic-bezier(0.3, 0.7, 0.4, 1); }
  .bado-svg.bado-idle .bado-shadow { animation: bado-shadow-pulse 4.2s infinite ease-in-out; }
  .group:hover .bado-svg.bado-idle .bado-root { animation: bado-jelly 0.65s ease-out; }
  .bado-svg.bado-active .bado-root {
    animation: bado-jelly 0.6s ease-out, bado-breathe 3.6s 0.6s infinite ease-in-out;
  }
  @keyframes bado-blink {
    0%, 90%, 100% { transform: scaleY(1); }
    93% { transform: scaleY(0.08); }
  }
  @keyframes bado-sway {
    0%, 100% { transform: none; }
    18% { transform: translateY(-6px) scale(0.95, 1.06); }
    32% { transform: translateY(0) scale(1.08, 0.92); }
    44% { transform: none; }
    60% { transform: rotate(-5deg); }
    74% { transform: rotate(4deg); }
    86% { transform: rotate(-2deg); }
  }
  @keyframes bado-shadow-pulse {
    0%, 100% { transform: scaleX(1); opacity: 0.08; }
    18% { transform: scaleX(0.84); opacity: 0.05; }
    32% { transform: scaleX(1.08); opacity: 0.1; }
  }
  @keyframes bado-jelly {
    0% { transform: scale(1.15, 0.85); }
    30% { transform: translateY(-8px) scale(0.92, 1.08); }
    55% { transform: scale(1.04, 0.97); }
    100% { transform: none; }
  }
  @keyframes bado-breathe {
    0%, 100% { transform: none; }
    50% { transform: scale(1.04, 0.96); }
  }
  @media (prefers-reduced-motion: reduce) {
    .bado-svg * { animation: none !important; }
  }
`;

const BADO_BODY_PATH =
  "M56 174 Q52 120 54 74 Q55 44 82 42 L118 42 Q145 44 146 74 Q148 120 144 174 Q133.0 184 122.0 174 Q111.0 184 100.0 174 Q89.0 184 78.0 174 Q67.0 184 56.0 174 Z M90 54 H110 A4 4 0 0 1 110 62 H90 A4 4 0 0 1 90 54 Z";

export function BadoLogoIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="27.5 38 145 145"
      role="img"
      aria-label="VibeBoarding"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d={BADO_BODY_PATH} fill="#EC5638" fillRule="evenodd" />
      <circle cx="84" cy="104" r="12" fill="#FFFFFF" />
      <circle cx="85" cy="105" r="6.5" fill="#141414" />
      <circle cx="116" cy="104" r="12" fill="#FFFFFF" />
      <circle cx="117" cy="105" r="6.5" fill="#141414" />
      <path
        d="M93 124 Q100 131 107 124"
        fill="none"
        stroke="#141414"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BadoMascot({
  className = "w-14 h-14",
  mode = "idle",
  showShadow = true,
}: {
  className?: string;
  mode?: "idle" | "active";
  showShadow?: boolean;
}) {
  const modeClass = mode === "active" ? "bado-active" : "bado-idle";
  return (
    <svg
      className={`bado-svg ${modeClass} ${className}`}
      viewBox="0 0 200 200"
      role="img"
      aria-label="Bado, mascotte de VibeBoarding"
      xmlns="http://www.w3.org/2000/svg"
    >
      <style>{BADO_ANIMATION_CSS}</style>
      {showShadow && (
        <ellipse
          className="bado-shadow"
          cx="100"
          cy="186"
          rx="46"
          ry="5"
          fill="#141414"
          opacity="0.08"
        />
      )}
      <g className="bado-root">
        <path d={BADO_BODY_PATH} fill="#EC5638" fillRule="evenodd" />
        <g className="bado-eye">
          <circle cx="84" cy="104" r="12" fill="#FFFFFF" />
          <g className="bado-pupil">
            <circle cx="85" cy="105" r="6.5" fill="#141414" />
          </g>
        </g>
        <g className="bado-eye">
          <circle cx="116" cy="104" r="12" fill="#FFFFFF" />
          <g className="bado-pupil">
            <circle cx="117" cy="105" r="6.5" fill="#141414" />
          </g>
        </g>
        <path
          d="M93 124 Q100 131 107 124"
          fill="none"
          stroke="#141414"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
