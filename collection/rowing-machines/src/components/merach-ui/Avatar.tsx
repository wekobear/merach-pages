import { useState } from 'react';
import { cn, type MerachCommonProps } from './utils';

/* Avatar image with a brand-tinted initials fallback. */

export type MerachAvatarShape = 'circle' | 'square';

export interface MerachAvatarProps extends MerachCommonProps {
  src?: string;
  /** @default name */
  alt?: string;
  /**
   * Name or text used to derive the fallback initials.
   * @default ""
   */
  name?: string;
  /**
   * Image and fallback diameter in pixels.
   * @default 36
   */
  size?: number;
  /** @default "circle" */
  shape?: MerachAvatarShape;
}

export const Avatar: React.FC<MerachAvatarProps> = ({
  src,
  alt,
  name = '',
  size = 36,
  shape = 'circle',
  className,
  style,
}) => {
  const initials = Array.from(name.trim()).slice(0, 2).join('').toUpperCase();
  const label = alt ?? name;

  return (
    <span
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center overflow-hidden font-semibold',
        'bg-[#14C3FF]/14 text-[#0369A1] dark:text-[#14C3FF]',
        shape === 'circle' ? 'rounded-full' : 'rounded-[10px]',
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.max(11, Math.round(size * 0.36)), ...style }}
      aria-label={label || undefined}
      role={label ? 'img' : undefined}
      aria-hidden={!label || undefined}
    >
      {src ? <AvatarImage key={src} src={src} fallback={initials} /> : initials}
    </span>
  );
};

function AvatarImage({ src, fallback }: { src: string; fallback: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return fallback;
  return <img src={src} alt="" onError={() => setFailed(true)} className="h-full w-full object-cover" />;
}

Avatar.displayName = 'Merach.Avatar';
