import React from 'react';
import { getBrandConfig } from '../../config/brandConfig';

interface BrandLogoProps {
  variant?: 'full' | 'icon';
  size?: 'sm' | 'md' | 'lg';
  showSlogan?: boolean;
  tone?: 'auto' | 'light' | 'dark';
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'full',
  size = 'md',
  showSlogan = false,
  tone = 'auto',
  className = ''
}) => {
  const brand = getBrandConfig();

  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-9 h-9',
    lg: 'w-11 h-11'
  };

  const titleSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl'
  };

  const textToneClass =
    tone === 'dark'
      ? 'text-white'
      : tone === 'light'
      ? 'text-slate-900'
      : 'text-slate-900 dark:text-white';

  const sloganToneClass =
    tone === 'dark'
      ? 'text-slate-400'
      : tone === 'light'
      ? 'text-slate-500'
      : 'text-slate-500 dark:text-slate-400';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {brand.logoUrl ? (
        <img
          src={brand.logoUrl}
          alt={brand.academyName}
          className={`${iconSizes[size]} rounded-xl object-contain shrink-0`}
        />
      ) : (
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`${iconSizes[size]} shrink-0`}
          aria-hidden="true"
        >
          <rect width="40" height="40" rx="10" fill="#0F172A" />
          <rect x="1" y="1" width="38" height="38" rx="9" stroke="#1E293B" strokeWidth="1.5" />
          {/* Clean minimalist three-node academy arc + shield pillar */}
          <path
            d="M11 26.5C13.5 21 16.5 18 20 18C23.5 18 26.5 21 29 26.5"
            stroke="#38BDF8"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M20 11V27"
            stroke="#0D9488"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="20" cy="11" r="2.6" fill="#38BDF8" />
          <circle cx="11" cy="26.5" r="2.3" fill="#0D9488" />
          <circle cx="29" cy="26.5" r="2.3" fill="#0D9488" />
          <circle cx="20" cy="27" r="2.2" fill="#F8FAFC" />
        </svg>
      )}

      {variant === 'full' && (
        <div className="flex flex-col leading-tight min-w-0">
          <span className={`font-extrabold tracking-tight truncate ${titleSizes[size]} ${textToneClass}`}>
            {brand.academyName}
          </span>
          {showSlogan ? (
            <span className={`text-[10px] font-medium truncate ${sloganToneClass}`}>
              {brand.tagline}
            </span>
          ) : (
            <span className="text-[10px] font-bold uppercase tracking-widest text-teal-600 dark:text-cyan-400">
              Technology Academy
            </span>
          )}
        </div>
      )}
    </div>
  );
};
