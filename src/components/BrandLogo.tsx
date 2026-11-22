import React, { useEffect, useState } from 'react';

export const BANGUNAN_POS_LOGO_URL = '/assets/aistudio/1795269952477_b4f1edf6.png';
export const UPLOADED_BRAND_LOGO_URL = BANGUNAN_POS_LOGO_URL;

export const BANGUNAN_POS_LOGO_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 100" width="340" height="100">
      <rect width="340" height="100" rx="8" fill="#ffffff"/>
      <g transform="translate(10, 8)">
        <rect x="26" y="8" width="52" height="68" rx="8" fill="none" stroke="#64748b" stroke-width="6"/>
        <line x1="38" y1="26" x2="66" y2="26" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
        <line x1="38" y1="40" x2="66" y2="40" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
        <line x1="38" y1="54" x2="56" y2="54" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
        <g transform="rotate(-45 30 48)">
          <rect x="14" y="20" width="30" height="16" rx="4" fill="#f97316"/>
          <rect x="25" y="36" width="8" height="36" rx="4" fill="#f97316"/>
        </g>
      </g>
      <text x="104" y="54" font-family="Arial Black, Arial, sans-serif" font-size="30" font-weight="900" fill="#0f172a" letter-spacing="-0.5">Bangunan POS</text>
      <text x="106" y="76" font-family="Arial, sans-serif" font-size="13" font-weight="700" font-style="italic" fill="#475569">Material Siap Kirim Kilat</text>
    </svg>`
  );

// Backwards-compatible alias for existing imports
export const TB_ERINA_LOGO_SVG = BANGUNAN_POS_LOGO_SVG;

export function isLegacyLogoUrl(url?: string | null): boolean {
  if (!url || !url.trim()) return true;
  const lower = url.trim().toLowerCase();
  if (lower === BANGUNAN_POS_LOGO_URL.toLowerCase()) return false;
  return (
    lower.includes('tb.erina') ||
    lower.includes('tb_erina') ||
    lower.includes('tb%20erina') ||
    lower.includes('tb%2berina') ||
    lower.includes('img_20261110') ||
    lower.includes('0b4a8b') ||
    lower.includes('56c20a') ||
    lower.endsWith('/icon.svg') ||
    lower === 'icon.svg' ||
    lower.startsWith('data:image/svg+xml')
  );
}

export function resolveBrandLogoUrl(customLogoUrl?: string | null): string {
  if (customLogoUrl && !isLegacyLogoUrl(customLogoUrl)) {
    return customLogoUrl;
  }
  return BANGUNAN_POS_LOGO_URL;
}

interface BrandLogoProps {
  variant?: 'icon' | 'full';
  theme?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  storeName?: string;
  tagline?: string;
  customLogoUrl?: string;
}

export const HouseELogoMark: React.FC<{
  className?: string;
  withLightBg?: boolean;
  src?: string;
  alt?: string;
}> = ({
  className = 'w-10 h-10',
  withLightBg = true,
  src = BANGUNAN_POS_LOGO_URL,
  alt = 'Bangunan POS',
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 overflow-hidden ${
        withLightBg ? 'bg-[#fcfcfb] rounded-xl shadow-xs border border-slate-200/80' : ''
      } ${className}`}
    >
      {!imgError && src ? (
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-contain rounded-lg"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
        />
      ) : (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <rect x="34" y="14" width="52" height="72" rx="8" fill="none" stroke="#64748b" strokeWidth="6" />
          <line x1="46" y1="34" x2="74" y2="34" stroke="#64748b" strokeWidth="6" strokeLinecap="round" />
          <line x1="46" y1="50" x2="74" y2="50" stroke="#64748b" strokeWidth="6" strokeLinecap="round" />
          <line x1="46" y1="66" x2="64" y2="66" stroke="#64748b" strokeWidth="6" strokeLinecap="round" />
          <g transform="rotate(-45 34 50)">
            <rect x="16" y="20" width="32" height="16" rx="4" fill="#f97316" />
            <rect x="28" y="36" width="9" height="38" rx="4" fill="#f97316" />
          </g>
        </svg>
      )}
    </div>
  );
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'full',
  theme = 'light',
  size = 'md',
  storeName = 'Bangunan POS',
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

  const resolvedSrc = resolveBrandLogoUrl(customLogoUrl);

  if (variant === 'icon') {
    return (
      <HouseELogoMark
        className={iconDims}
        withLightBg={true}
        src={resolvedSrc}
        alt={storeName}
      />
    );
  }

  return (
    <div className="inline-flex items-center gap-2.5 sm:gap-3 min-w-0">
      <HouseELogoMark
        className={iconDims}
        withLightBg={true}
        src={resolvedSrc}
        alt={storeName}
      />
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
