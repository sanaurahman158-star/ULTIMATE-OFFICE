import React from 'react';

export interface AppLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  logoUrl?: string;
  showWordmark?: boolean;
  wordmarkSubtitle?: string;
  className?: string;
  companyName?: string;
  productName?: string;
  onClick?: () => void;
  title?: string;
}

const sizeMap = {
  xs: { box: 'w-6 h-6', px: 24, font: 'text-[9px]' },
  sm: { box: 'w-8 h-8', px: 32, font: 'text-[11px]' },
  md: { box: 'w-10 h-10', px: 40, font: 'text-xs' },
  lg: { box: 'w-14 h-14', px: 56, font: 'text-sm' },
  xl: { box: 'w-20 h-20', px: 80, font: 'text-base' },
  '2xl': { box: 'w-28 h-28', px: 112, font: 'text-xl' },
};

/**
 * Modern, Premium, Professional Logo for MS TECHNOLOGIES - ULTIMATE OFFICE
 * Features:
 * - Brand Colors: Red (#dc2626 / #ef4444) and Black (#09090b / #18181b)
 * - Unique design combining "UO" monogram with an AI circuit & neural core symbol
 * - Supports custom uploaded logo (PNG, JPG, JPEG, SVG) with graceful fallback
 */
export const AppLogo: React.FC<AppLogoProps> = ({
  size = 'md',
  logoUrl,
  showWordmark = false,
  wordmarkSubtitle,
  className = '',
  companyName = 'MS TECHNOLOGIES',
  productName = 'ULTIMATE OFFICE',
  onClick,
  title,
}) => {
  const { box, px } = sizeMap[size] || sizeMap.md;
  const isCustom = Boolean(logoUrl && logoUrl.trim().length > 0);

  // Default Vector Logo: MS TECHNOLOGIES - ULTIMATE OFFICE
  // Hexagonal precision obsidian frame, crimson red AI circuit traces, "UO" monogram
  const defaultSvg = (
    <svg
      viewBox="0 0 120 120"
      width={px}
      height={px}
      className={`${box} shrink-0 select-none drop-shadow-sm`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Obsidian Black Radial Gradient */}
        <radialGradient id="uoDarkBg" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#27272a" />
          <stop offset="45%" stopColor="#18181b" />
          <stop offset="100%" stopColor="#09090b" />
        </radialGradient>

        {/* Crimson Red Gradient */}
        <linearGradient id="uoRedGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff4d4d" />
          <stop offset="50%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#991b1b" />
        </linearGradient>

        {/* Tech Silver Gradient */}
        <linearGradient id="uoSilverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="70%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>

        {/* Red Glow Filter */}
        <filter id="uoGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Rounded Hexagonal / Squircle Base */}
      <rect
        x="6"
        y="6"
        width="108"
        height="108"
        rx="26"
        fill="url(#uoDarkBg)"
        stroke="#27272a"
        strokeWidth="2"
      />

      {/* Outer Tech Circuit Accent (Red & Black) */}
      <rect
        x="8.5"
        y="8.5"
        width="103"
        height="103"
        rx="23.5"
        fill="none"
        stroke="url(#uoRedGrad)"
        strokeWidth="1.5"
        strokeOpacity="0.4"
      />

      {/* AI Circuit Path Traces */}
      <g opacity="0.85">
        {/* Left top circuit branch */}
        <path
          d="M 18 36 L 30 36 L 36 30 L 48 30"
          fill="none"
          stroke="#71717a"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="18" cy="36" r="2.5" fill="#ef4444" />
        <circle cx="48" cy="30" r="2" fill="#ef4444" />

        {/* Right bottom circuit branch */}
        <path
          d="M 102 84 L 90 84 L 84 90 L 72 90"
          fill="none"
          stroke="#71717a"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="102" cy="84" r="2.5" fill="#ef4444" />
        <circle cx="72" cy="90" r="2" fill="#ef4444" />
      </g>

      {/* Monogram: "U" (Silver/White Tech Bold) */}
      <path
        d="M 32 38 L 44 38 L 44 65 C 44 72 49 76 56 76 C 63 76 68 72 68 65 L 68 38 L 80 38 L 80 66 C 80 80 69 88 56 88 C 43 88 32 80 32 66 Z"
        fill="url(#uoSilverGrad)"
      />

      {/* Monogram: "O" Intersected with AI Circuit Neural Node (Crimson Red) */}
      <g filter="url(#uoGlow)">
        {/* Dynamic angled 'O' contour with tech cutouts */}
        <path
          d="M 68 40 C 76 40 88 47 88 60 C 88 73 76 80 68 80"
          fill="none"
          stroke="url(#uoRedGrad)"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Center AI Circuit Diamond Core */}
        <polygon
          points="68,54 74,60 68,66 62,60"
          fill="#ffffff"
        />

        {/* Connecting AI bus traces */}
        <line x1="68" y1="46" x2="68" y2="52" stroke="#ff4d4d" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="68" y1="68" x2="68" y2="74" stroke="#ff4d4d" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="54" y1="60" x2="60" y2="60" stroke="#ff4d4d" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="76" y1="60" x2="82" y2="60" stroke="#ff4d4d" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Micro-badge: MS (Company Initials at Bottom) */}
      <g transform="translate(60, 99)">
        <rect x="-18" y="-7" width="36" height="11" rx="4" fill="#18181b" stroke="#3f3f46" strokeWidth="1" />
        <text
          x="0"
          y="1.5"
          fill="#fca5a5"
          fontSize="6.5"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          letterSpacing="0.8"
          textAnchor="middle"
        >
          MS TECH
        </text>
      </g>
    </svg>
  );

  return (
    <div
      onClick={onClick}
      title={title || `${productName} by ${companyName}`}
      className={`inline-flex items-center gap-3 ${onClick ? 'cursor-pointer group' : ''} ${className}`}
    >
      {/* Logo Mark Container */}
      <div
        className={`${box} rounded-xl overflow-hidden flex items-center justify-center shrink-0 transition-transform ${
          onClick ? 'group-hover:scale-105 group-hover:shadow-md' : ''
        }`}
      >
        {isCustom ? (
          <img
            src={logoUrl}
            alt={`${companyName} Logo`}
            className="w-full h-full object-contain bg-zinc-950 rounded-xl p-0.5 border border-red-500/30 shadow-2xs"
            onError={(e) => {
              console.warn('Custom logo failed to render, falling back to default:', e);
              const target = e.currentTarget;
              target.style.display = 'none';
            }}
          />
        ) : (
          defaultSvg
        )}
      </div>

      {/* Wordmark Lockup (Optional) */}
      {showWordmark && (
        <div className="flex flex-col select-none leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="font-display font-extrabold text-base tracking-tight text-white group-hover:text-red-400 transition-colors">
              {productName}
            </span>
          </div>
          <span className="text-[11px] font-medium text-zinc-400 tracking-normal flex items-center gap-1">
            <span className="text-red-500 font-bold">MS</span> {wordmarkSubtitle || companyName}
          </span>
        </div>
      )}
    </div>
  );
};
