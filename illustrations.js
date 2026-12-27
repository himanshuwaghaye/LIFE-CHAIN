// Custom crisp SVG illustrations matching the LIFECHAIN reference UI/UX

export const SVG_ICONS = {
  back: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`,
  chevronRight: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>`,
  check: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
  shieldCheck: `<svg width="26" height="26" viewBox="0 0 24 24" fill="#14b86a" aria-hidden="true"><path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm-1.06 13.54L7.4 12l1.41-1.41 2.12 2.12 4.24-4.24 1.41 1.41-5.64 5.66z"/></svg>`,
  mic: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>`,
  bell: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`
};

export function logoShieldSvg() {
  return `
  <svg width="72" height="78" viewBox="0 0 80 86" fill="none" aria-hidden="true">
    <path d="M40 4L8 16v22c0 21.5 13.6 40.5 32 45 18.4-4.5 32-23.5 32-45V16L40 4z" fill="url(#lcLogoGrad)" stroke="#0A3EA8" stroke-width="2"/>
    <path d="M40 10L14 20v18c0 18.2 11.2 34.4 26 38.6 14.8-4.2 26-20.4 26-38.6V20L40 10z" fill="#ffffff" fill-opacity="0.14"/>
    <circle cx="40" cy="28" r="5.5" fill="#ffffff"/>
    <circle cx="28" cy="33" r="4.5" fill="#dbeafe"/>
    <circle cx="52" cy="33" r="4.5" fill="#dbeafe"/>
    <path d="M32 52c0-5 3.6-9 8-9s8 4 8 9v6H32v-6z" fill="#ffffff"/>
    <path d="M21 53c0-4 2.8-7 6.5-7 1.8 0 3.4.7 4.5 1.8v10.2H21V53z" fill="#dbeafe"/>
    <path d="M59 53c0-4-2.8-7-6.5-7-1.8 0-3.4.7-4.5 1.8v10.2H59V53z" fill="#dbeafe"/>
    <defs>
      <linearGradient id="lcLogoGrad" x1="8" y1="4" x2="72" y2="82" gradientUnits="userSpaceOnUse">
        <stop stop-color="#2974FF"/>
        <stop offset="1" stop-color="#09368F"/>
      </linearGradient>
    </defs>
  </svg>`;
}

export function welcomeFamilyIllustration() {
  return `
  <svg viewBox="0 0 280 210" fill="none" aria-hidden="true">
    <ellipse cx="140" cy="186" rx="115" ry="16" fill="#C9DDFB" fill-opacity="0.6"/>
    <!-- Subtle City Skyline -->
    <rect x="28" y="108" width="24" height="72" rx="4" fill="#D5E5FD"/>
    <rect x="58" y="88" width="28" height="92" rx="4" fill="#C5DCFC"/>
    <rect x="192" y="94" width="28" height="86" rx="4" fill="#C5DCFC"/>
    <rect x="226" y="116" width="24" height="64" rx="4" fill="#D5E5FD"/>
    <!-- Large Shield Backdrop -->
    <path d="M140 16L68 42v48c0 45 30.6 85 72 95 41.4-10 72-50 72-95V42L140 16z" fill="url(#welcomeShield)" stroke="#FFFFFF" stroke-width="5"/>
    <!-- Family Silhouette -->
    <circle cx="112" cy="88" r="13" fill="#1E3A7B"/>
    <path d="M90 158v-36c0-10 8-18 18-18h8c10 0 18 8 18 18v36H90z" fill="#1E3A7B"/>
    <circle cx="168" cy="92" r="12" fill="#274B9C"/>
    <path d="M148 158v-34c0-9 7-17 16-17h8c9 0 16 8 16 17v34h-40z" fill="#274B9C"/>
    <circle cx="140" cy="116" r="9" fill="#0B57D0"/>
    <path d="M126 162v-22c0-7 6-13 13-13h2c7 0 13 6 13 13v22h-28z" fill="#0B57D0"/>
    <defs>
      <linearGradient id="welcomeShield" x1="140" y1="16" x2="140" y2="185" gradientUnits="userSpaceOnUse">
        <stop stop-color="#EBF3FF"/>
        <stop offset="1" stop-color="#BAD4FB"/>
      </linearGradient>
    </defs>
  </svg>`;
}

export function jeevanBotIllustration() {
  return `
  <svg width="136" height="122" viewBox="0 0 140 126" fill="none" aria-hidden="true">
    <ellipse cx="70" cy="116" rx="44" ry="8" fill="#C9DDFB" fill-opacity="0.7"/>
    <!-- Headphones -->
    <path d="M32 54c0-21 17-38 38-38s38 17 38 38" stroke="#135BEC" stroke-width="6" stroke-linecap="round"/>
    <rect x="24" y="46" width="12" height="24" rx="6" fill="#0A3EA8"/>
    <rect x="104" y="46" width="12" height="24" rx="6" fill="#0A3EA8"/>
    <!-- Head -->
    <rect x="35" y="26" width="70" height="52" rx="22" fill="#FFFFFF" stroke="#D1E3FF" stroke-width="3"/>
    <rect x="44" y="36" width="52" height="32" rx="14" fill="#0B1E42"/>
    <circle cx="58" cy="50" r="4.5" fill="#4ADE80"/>
    <circle cx="82" cy="50" r="4.5" fill="#4ADE80"/>
    <path d="M62 59c3 3 13 3 16 0" stroke="#60A5FA" stroke-width="2.5" stroke-linecap="round"/>
    <!-- Body + Shield -->
    <path d="M44 82h52l6 28H38l6-28z" fill="#FFFFFF" stroke="#D1E3FF" stroke-width="2.5"/>
    <path d="M70 86l-10 4v7c0 6.5 4.2 12.2 10 13.8 5.8-1.6 10-7.3 10-13.8v-7l-10-4z" fill="#135BEC"/>
    <path d="M66.5 96.5l2.5 2.5 5-5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

export function policyReaderIllustration() {
  return `
  <svg width="110" height="96" viewBox="0 0 110 96" fill="none" aria-hidden="true">
    <rect x="18" y="14" width="60" height="72" rx="12" fill="#2974FF"/>
    <rect x="28" y="28" width="34" height="5" rx="2.5" fill="#FFFFFF" fill-opacity="0.9"/>
    <rect x="28" y="39" width="28" height="5" rx="2.5" fill="#FFFFFF" fill-opacity="0.7"/>
    <rect x="28" y="50" width="24" height="5" rx="2.5" fill="#FFFFFF" fill-opacity="0.7"/>
    <rect x="64" y="6" width="30" height="22" rx="8" fill="#14B86A" stroke="#FFFFFF" stroke-width="2.5"/>
    <text x="79" y="21" text-anchor="middle" fill="#FFFFFF" font-size="11" font-weight="800" font-family="sans-serif">AI</text>
    <path d="M78 46l-16 6v14c0 11 6.8 20.5 16 23 9.2-2.5 16-12 16-23V52l-16-6z" fill="#0A3EA8" stroke="#FFFFFF" stroke-width="3"/>
    <path d="M72 67l4.2 4.2 8.5-8.5" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

export function lifealertBellIllustration() {
  return `
  <svg width="104" height="90" viewBox="0 0 104 90" fill="none" aria-hidden="true">
    <path d="M22 24l-8-6M20 38h-10M82 24l8-6M84 38h10" stroke="#F59E0B" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M52 14c-14 0-24 10-24 25v16l-7 9h62l-7-9V39c0-15-10-25-24-25z" fill="url(#bellGrad)"/>
    <circle cx="52" cy="70" r="8" fill="#0A3EA8"/>
    <defs>
      <linearGradient id="bellGrad" x1="52" y1="14" x2="52" y2="64" gradientUnits="userSpaceOnUse">
        <stop stop-color="#3B82F6"/>
        <stop offset="1" stop-color="#0B47B8"/>
      </linearGradient>
    </defs>
  </svg>`;
}

export function familyProtectionIllustration() {
  return `
  <svg width="180" height="114" viewBox="0 0 180 114" fill="none" aria-hidden="true">
    <ellipse cx="90" cy="104" rx="74" ry="8" fill="#C9DDFB" fill-opacity="0.6"/>
    <!-- Father -->
    <circle cx="62" cy="34" r="14" fill="#FDBA74"/>
    <path d="M40 94V66c0-10 8-18 18-18h8c10 0 18 8 18 18v28H40z" fill="#0D9488"/>
    <!-- Mother -->
    <circle cx="114" cy="38" r="13" fill="#FED7AA"/>
    <path d="M94 94V68c0-9 7-17 16-17h8c9 0 16 8 16 17v26H94z" fill="#2563EB"/>
    <!-- Child -->
    <circle cx="88" cy="56" r="10" fill="#FDE68A"/>
    <path d="M74 96V78c0-7 6-12 13-12h2c7 0 13 5 13 12v18H74z" fill="#F59E0B"/>
    <!-- Protective Shield -->
    <path d="M138 50l-16 6v14c0 11 6.8 20.5 16 23 9.2-2.5 16-12 16-23V56l-16-6z" fill="#135BEC" stroke="#FFFFFF" stroke-width="3"/>
    <path d="M132 71l4.2 4.2 8.5-8.5" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

export function financialGaugeSvg(ratio) {
  // ratio 0..1.2 clamped to 0..1
  const pct = Math.max(0.05, Math.min(1, ratio));
  const angle = -90 + pct * 180; // -90deg (left) to +90deg (right)
  return `
  <svg width="240" height="136" viewBox="0 0 240 136" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="gaugeArc" x1="24" y1="110" x2="216" y2="110" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#EF4444"/>
        <stop offset="48%" stop-color="#F59E0B"/>
        <stop offset="100%" stop-color="#14B86A"/>
      </linearGradient>
    </defs>
    <path d="M26 116 A94 94 0 0 1 214 116" stroke="#E2ECFC" stroke-width="18" stroke-linecap="round"/>
    <path d="M26 116 A94 94 0 0 1 214 116" stroke="url(#gaugeArc)" stroke-width="18" stroke-linecap="round"/>
    <!-- Needle -->
    <g transform="translate(120,116) rotate(${angle})">
      <line x1="0" y1="0" x2="0" y2="-76" stroke="#0F1E3A" stroke-width="4" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="8" fill="#0F1E3A"/>
    </g>
    <!-- Center Shield -->
    <path d="M120 64l-14 5v12c0 9.5 6 17.8 14 20 8-2.2 14-10.5 14-20V69l-14-5z" fill="#14B86A"/>
    <path d="M114.5 82l3.5 3.5 7.5-7.5" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

export function claimClipboardIllustration() {
  return `
  <svg width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden="true">
    <rect x="20" y="14" width="52" height="68" rx="10" fill="#FFFFFF" stroke="#2974FF" stroke-width="3.5"/>
    <rect x="34" y="8" width="24" height="12" rx="5" fill="#135BEC"/>
    <line x1="31" y1="36" x2="61" y2="36" stroke="#93C5FD" stroke-width="4" stroke-linecap="round"/>
    <line x1="31" y1="48" x2="55" y2="48" stroke="#93C5FD" stroke-width="4" stroke-linecap="round"/>
    <line x1="31" y1="60" x2="49" y2="60" stroke="#93C5FD" stroke-width="4" stroke-linecap="round"/>
    <circle cx="68" cy="64" r="16" fill="#135BEC" stroke="#FFFFFF" stroke-width="3"/>
    <path d="M61 64l4.5 4.5 9-9" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

export function lifevaultFolderIllustration() {
  return `
  <svg width="116" height="92" viewBox="0 0 116 92" fill="none" aria-hidden="true">
    <path d="M14 22c0-5 4-9 9-9h22l8 9h40c5 0 9 4 9 9v44c0 5-4 9-9 9H23c-5 0-9-4-9-9V22z" fill="#FBBF24"/>
    <rect x="24" y="28" width="68" height="46" rx="8" fill="#60A5FA" fill-opacity="0.28"/>
    <path d="M14 34h88v41c0 5-4 9-9 9H23c-5 0-9-4-9-9V34z" fill="#F59E0B"/>
    <!-- Padlock -->
    <rect x="44" y="42" width="32" height="28" rx="7" fill="#0B57D0" stroke="#FFFFFF" stroke-width="2.5"/>
    <path d="M51 42v-6a9 9 0 0 1 18 0v6" stroke="#0A3EA8" stroke-width="4" stroke-linecap="round"/>
    <circle cx="60" cy="55" r="3.5" fill="#FFFFFF"/>
  </svg>`;
}

export function emergencySirenIllustration() {
  return `
  <svg width="116" height="102" viewBox="0 0 116 102" fill="none" aria-hidden="true">
    <path d="M22 30l-10-6M18 48H6M34 16l-6-10M94 30l10-6M98 48h12M82 16l6-10M58 10V2" stroke="#EF4444" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M34 72V48c0-13.3 10.7-24 24-24s24 10.7 24 24v24H34z" fill="url(#sirenGrad)"/>
    <path d="M44 48c0-7.7 6.3-14 14-14" stroke="#FFFFFF" stroke-opacity="0.65" stroke-width="4" stroke-linecap="round"/>
    <rect x="24" y="72" width="68" height="14" rx="5" fill="#B91C1C"/>
    <defs>
      <linearGradient id="sirenGrad" x1="58" y1="24" x2="58" y2="72" gradientUnits="userSpaceOnUse">
        <stop stop-color="#F87171"/>
        <stop offset="1" stop-color="#DC2626"/>
      </linearGradient>
    </defs>
  </svg>`;
}
