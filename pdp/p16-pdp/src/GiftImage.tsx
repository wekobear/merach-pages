import type { Gift } from './data';

// Both crops use the two item photos in the official square P16 Christmas artwork.
export function GiftImage({ gift, className = '' }: { gift: Gift; className?: string }) {
  const top = gift.id === 'seat' ? -327 : -473;
  return <span role="img" aria-label={gift.name} className={`relative block overflow-hidden ${className}`}>
    <img aria-hidden="true" alt="" src="./assets/p16-christmas-gifts.webp" loading="lazy"
      className="pointer-events-none absolute max-w-none"
      style={{ width: '847%', left: '-581%', top: `${top}%` }}/>
  </span>;
}
