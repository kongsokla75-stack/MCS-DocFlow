import React from 'react';

interface LogoProps {
  compact?: boolean;
  dark?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ compact = false, dark = false }) => {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" fill="#EA580C" />
        <path
          d="M9 9.5C9 8.67157 9.67157 8 10.5 8H18.5L23 12.5V22.5C23 23.3284 22.3284 24 21.5 24H10.5C9.67157 24 9 23.3284 9 22.5V9.5Z"
          fill="#FFF7ED"
        />
        <path d="M18.5 8L23 12.5H19.5C18.9477 12.5 18.5 12.0523 18.5 11.5V8Z" fill="#9A3412" />
        <path
          d="M12 15.5H20M12 18.5H17.5"
          stroke="#9A3412"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
      {!compact && (
        <span
          className={`text-lg font-bold tracking-tight ${
            dark ? 'text-white' : 'text-stone-900'
          }`}
        >
          MCS DocFlow
        </span>
      )}
    </span>
  );
};
