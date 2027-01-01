import React from 'react';

export function ComicFreezeIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      {/* Offset comic drop shadow */}
      <polygon
        points="15,4 23,9.5 23,20.5 15,26 7,20.5 7,9.5"
        fill="#0B0D14"
      />
      {/* Ice crystal shield */}
      <polygon
        points="14,2.5 22,8 22,19 14,24.5 6,19 6,8"
        fill="#38BDF8"
        stroke="#0B0D14"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Cel highlight facet */}
      <polygon
        points="14,3.8 20.6,8.3 14,13 7.4,8.3"
        fill="#BAE6FD"
      />
      {/* Snowflake spokes */}
      <path
        d="M14 7.5V19.5M8.8 10.5L19.2 16.5M19.2 10.5L8.8 16.5"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="14" cy="13.5" r="2" fill="#FFFFFF" stroke="#0B0D14" strokeWidth="1.2" />
    </svg>
  );
}

export function ComicMedalIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      {/* Ribbon tails */}
      <path
        d="M9 3H13.2L14 9.5H10.5L9 3Z"
        fill="#EF4444"
        stroke="#0B0D14"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M19 3H14.8L14 9.5H17.5L19 3Z"
        fill="#F97316"
        stroke="#0B0D14"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Hard comic ink shadow */}
      <circle cx="15" cy="18" r="7.5" fill="#0B0D14" />
      {/* Medal coin */}
      <circle
        cx="14"
        cy="17"
        r="7.5"
        fill="#FACC15"
        stroke="#0B0D14"
        strokeWidth="2.2"
      />
      {/* Inner cel rim */}
      <circle cx="14" cy="17" r="4.8" fill="#FDE047" stroke="#0B0D14" strokeWidth="1.3" />
      {/* Center comic star */}
      <path
        d="M14 13.7L15 15.8L17.3 16.1L15.6 17.7L16 20L14 18.9L12 20L12.4 17.7L10.7 16.1L13 15.8L14 13.7Z"
        fill="#FFFFFF"
        stroke="#0B0D14"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ComicCrownIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      {/* Comic offset shadow */}
      <path
        d="M5 20.5L4 10.5L10.2 14.8L15 7.5L19.8 14.8L26 10.5L25 20.5H5Z"
        fill="#0B0D14"
      />
      {/* Main gold crown */}
      <path
        d="M4 19.5L3 9.5L9.2 13.8L14 6.5L18.8 13.8L25 9.5L24 19.5H4Z"
        fill="#FACC15"
        stroke="#0B0D14"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Band base */}
      <rect
        x="4"
        y="19.5"
        width="20"
        height="4"
        rx="1.5"
        fill="#F59E0B"
        stroke="#0B0D14"
        strokeWidth="2"
      />
      {/* Jewels / peaks */}
      <circle cx="14" cy="6" r="1.7" fill="#FEF08A" stroke="#0B0D14" strokeWidth="1.5" />
      <circle cx="3.2" cy="9" r="1.4" fill="#FEF08A" stroke="#0B0D14" strokeWidth="1.4" />
      <circle cx="24.8" cy="9" r="1.4" fill="#FEF08A" stroke="#0B0D14" strokeWidth="1.4" />
      <circle cx="14" cy="15.2" r="1.7" fill="#EF4444" stroke="#0B0D14" strokeWidth="1.2" />
    </svg>
  );
}

export function ComicFlameIcon({ size = 20, muted = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path
        d="M12.9 1.6C13.3 5.9 18.6 8.4 18.6 14.3C18.6 18.9 15.5 22.3 12 22.3C8.1 22.3 5.4 19.1 5.4 14.9C5.4 11.4 7.3 8.6 9.2 6.8C9.2 9 10.6 10.1 11.5 10.1C10.5 6.8 11.4 4.1 12.9 1.6Z"
        fill="currentColor"
        fillOpacity={muted ? 0.55 : 1}
        stroke="#0B0D14"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}
