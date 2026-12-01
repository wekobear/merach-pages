import React from 'react';

interface HeroWordmarkProps {
  size?: 'sm' | 'lg';
  badge?: string;
  forceDark?: boolean;
}

/**
 * MERACH Brand Wordmark using exact Figma-exported SVG assets
 * (node 131763:3578 black for light mode, 131763:3576 white for dark mode)
 */
const BASE = import.meta.env.BASE_URL;

export const HeroWordmark: React.FC<HeroWordmarkProps> = ({
  size = 'sm',
  badge,
  forceDark,
}) => {
  const heightClass = size === 'lg' ? 'h-[26px] sm:h-[30px]' : 'h-[15px]';

  const renderLogoImg = () => {
    if (forceDark === true) {
      return (
        <img
          src={`${BASE}assets/merach-wordmark-light.svg`}
          alt="MERACH"
          className={`${heightClass} w-auto object-contain`}
        />
      );
    }
    if (forceDark === false) {
      return (
        <img
          src={`${BASE}assets/merach-wordmark-dark.svg`}
          alt="MERACH"
          className={`${heightClass} w-auto object-contain`}
        />
      );
    }
    return (
      <>
        <img
          src={`${BASE}assets/merach-wordmark-dark.svg`}
          alt="MERACH"
          className={`${heightClass} w-auto object-contain block dark:hidden`}
        />
        <img
          src={`${BASE}assets/merach-wordmark-light.svg`}
          alt="MERACH"
          className={`${heightClass} w-auto object-contain hidden dark:block`}
        />
      </>
    );
  };

  if (size === 'lg') {
    return (
      <div className="flex items-center gap-3 select-none">
        {renderLogoImg()}
        {badge && (
          <span className="inline-flex items-center rounded-full bg-[var(--foreground)] px-2.5 py-0.5 text-[11px] font-semibold tracking-tight text-[var(--background)]">
            {badge}
          </span>
        )}
      </div>
    );
  }

  return <div className="flex items-center select-none">{renderLogoImg()}</div>;
};
