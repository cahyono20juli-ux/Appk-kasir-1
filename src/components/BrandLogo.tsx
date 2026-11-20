import React from 'react';

export const UPLOADED_BRAND_LOGO_URL = '/assets/aistudio/IMG_20261110_153834_418628c2.jpg';

export const TB_ERINA_LOGO_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 100" width="340" height="100">
      <rect width="340" height="100" rx="8" fill="#ffffff"/>
      <g transform="translate(8, 2) scale(0.86)">
        <path d="M57.5 14.1 L7.5 54.1 L12.5 59.9 L57.5 23.1 Z" fill="#0B4A8B"/>
        <path d="M62.5 14.1 L82 29.7 L82 17 L92 17 L92 37.7 L112.5 54.1 L107.5 59.9 L62.5 23.1 Z" fill="#56C20A"/>
        <path d="M22 57.5 L57.5 28.7 L57.5 58 L40 58 L40 66 L57.5 66 L57.5 75 L40 75 L40 83 L57.5 83 L57.5 96 L22 96 Z" fill="#0B4A8B"/>
        <path d="M62.5 28.7 L98 57.5 L98 96 L62.5 96 Z" fill="#56C20A"/>
      </g>
      <text x="116" y="54" font-family="Arial Black, Arial, sans-serif" font-size="36" font-weight="900" fill="#0f172a" letter-spacing="-0.5">TB.ERINA</text>
      <text x="118" y="76" font-family="Arial, sans-serif" font-size="14" font-weight="700" font-style="italic" fill="#1e293b">Material Siap Kirim Kilat</text>
    </svg>`
  );

interface BrandLogoProps {
  variant?: 'icon' | 'full';
  theme?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  storeName?: string;
  tagline?: string;
  customLogoUrl?: string;
}

export const HouseELogoMark: React.FC<{ className?: string; withLightBg?: boolean }> = ({
  className = 'w-10 h-10',
  withLightBg = true,
}) => (
  <div
    className={`inline-flex items-center justify-center shrink-0 overflow-hidden ${
      withLightBg ? 'bg-white rounded-xl p-1 shadow-xs border border-slate-200/80' : ''
    } ${className}`}
  >
    <svg viewBox="0 0 120 105" className="w-full h-full" aria-hidden="true">
      <path d="M57.5 12.1 L7.5 52.1 L12.5 57.9 L57.5 21.1 Z" fill="#0B4A8B" />
      <path d="M62.5 12.1 L82 27.7 L82 15 L92 15 L92 35.7 L112.5 52.1 L107.5 57.9 L62.5 21.1 Z" fill="#56C20A" />
      <path
        d="M22 55.5 L57.5 26.7 L57.5 56 L40 56 L40 64 L57.5 64 L57.5 73 L40 73 L40 81 L57.5 81 L57.5 94 L22 94 Z"
        fill="#0B4A8B"
      />
      <path d="M62.5 26.7 L98 55.5 L98 94 L62.5 94 Z" fill="#56C20A" />
    </svg>
  </div>
);

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'full',
  theme = 'light',
  size = 'md',
  storeName = 'TB.ERINA',
  tagline = 'Material Siap Kirim Kilat',
  customLogoUrl,
}) => {
  const iconDims =
    size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-14 h-14' : 'w-10 h-10';
  const titleSize =
    size === 'sm'
      ? 'text-sm'
      : size === 'lg'
      ? 'text-2xl sm:text-3xl'
      : 'text-base sm:text-lg';
  const tagSize =
    size === 'sm'
      ? 'text-[9px]'
      : size === 'lg'
      ? 'text-xs sm:text-sm'
      : 'text-[10px] sm:text-xs';

  if (variant === 'icon') {
    if (customLogoUrl === UPLOADED_BRAND_LOGO_URL) {
      return (
        <div className={`${iconDims} rounded-xl bg-white p-0.5 overflow-hidden border border-slate-200/80 shrink-0`}>
          <img
            src={UPLOADED_BRAND_LOGO_URL}
            alt={storeName}
            className="w-full h-full object-contain"
            referrerPolicy="no-referrer"
          />
        </div>
      );
    }
    return <HouseELogoMark className={iconDims} withLightBg={true} />;
  }

  return (
    <div className="inline-flex items-center gap-2.5 sm:gap-3 min-w-0">
      <HouseELogoMark className={iconDims} withLightBg={theme === 'dark' || true} />
      <div className="min-w-0 leading-none">
        <div
          className={`font-sans font-black tracking-tight uppercase truncate ${titleSize} ${
            theme === 'dark' ? 'text-white' : 'text-slate-950'
          }`}
        >
          {storeName}
        </div>
        <div
          className={`font-sans font-bold italic truncate mt-0.5 ${tagSize} ${
            theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
          }`}
        >
          {tagline}
        </div>
      </div>
    </div>
  );
};

export default BrandLogo;
