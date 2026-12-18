import React from 'react';

export function LotusIcon({ className = 'w-12 h-12' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M32 10C27.5 17 26 24.5 32 34C38 24.5 36.5 17 32 10Z"
        fill="#D64994"
      />
      <path
        d="M20.5 15.5C19 22.5 22 29.5 30 34.5C27.5 25.5 25 19.5 20.5 15.5Z"
        fill="#D64994"
      />
      <path
        d="M43.5 15.5C45 22.5 42 29.5 34 34.5C36.5 25.5 39 19.5 43.5 15.5Z"
        fill="#D64994"
      />
      <path
        d="M12.5 24C14 30.5 19.5 35 28.5 36.5C23.5 30 18.5 26 12.5 24Z"
        fill="#D64994"
      />
      <path
        d="M51.5 24C50 30.5 44.5 35 35.5 36.5C40.5 30 45.5 26 51.5 24Z"
        fill="#D64994"
      />
      <path
        d="M13 31.5C13 42.5 21 50.5 31 54.5C24.5 47.5 20.5 41.5 18 33.5C16.2 32.5 14.5 32 13 31.5Z"
        fill="#009092"
      />
      <path
        d="M51 31.5C51 42.5 43 50.5 33 54.5C39.5 47.5 43.5 41.5 46 33.5C47.8 32.5 49.5 32 51 31.5Z"
        fill="#009092"
      />
      <path
        d="M21 38C23.5 44.5 27.5 49.5 32 53.5C36.5 49.5 40.5 44.5 43 38C39.5 40.5 35.8 41.8 32 41.8C28.2 41.8 24.5 40.5 21 38Z"
        fill="#007A7C"
      />
    </svg>
  );
}

export default function BloomLogo({ size = 'md', showPortalLabel = true }) {
  const heightClass = size === 'sm' ? 'h-9' : 'h-12';

  return (
    <div className="inline-flex flex-col select-none">
      <img
        src="/bloomlife-logo.png"
        alt="BloomLife Hospital"
        className={`${heightClass} w-auto object-contain`}
      />
      {showPortalLabel && (
        <span
          className={`${
            size === 'sm' ? 'text-sm pl-11' : 'text-base pl-14'
          } font-semibold text-slate-600 tracking-wide mt-0.5`}
        >
          Patient Portal
        </span>
      )}
    </div>
  );
}
