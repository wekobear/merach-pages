import { useMemo } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { clamp, cn, finiteOr, type MerachCommonProps } from './utils';

/* Tiled text watermark. The SVG tile is applied as a CSS mask so the mark follows the theme foreground color. */

export interface MerachWatermarkProps extends MerachCommonProps {
  /** Text or stacked lines to repeat. @default "MERACH" */
  content?: string | string[];
  /** Rotation in degrees. @default -22 */
  rotate?: number;
  /** @default 0.08 */
  opacity?: number;
  /** Font size in pixels. @default 13 */
  fontSize?: number;
  /** Horizontal and vertical gap between tiles in pixels. @default [96, 72] */
  gap?: [number, number];
  /** @default 10 */
  zIndex?: number;
  /** Cover the viewport instead of the children container. */
  fullPage?: boolean;
  children?: ReactNode;
}

const XML_ESCAPE: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

/** Estimated rendered width: full-width glyphs count as 1em, Latin as 0.6em. */
function measureText(text: string, fontSize: number): number {
  let width = 0;
  for (const char of text) width += (char.codePointAt(0) ?? 0) > 0xff ? fontSize : fontSize * 0.6;
  return width;
}

/** Build one repeating tile sized to the rotated text block plus the gap. */
function buildTile(lines: string[], rotate: number, fontSize: number, gapX: number, gapY: number): string {
  const lineHeight = fontSize * 1.4;
  const textWidth = Math.ceil(Math.max(...lines.map((line) => measureText(line, fontSize))));
  const textHeight = (lines.length - 1) * lineHeight + fontSize;
  const radians = (rotate * Math.PI) / 180;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));
  const width = Math.ceil(textWidth * cos + textHeight * sin + gapX);
  const height = Math.ceil(textWidth * sin + textHeight * cos + gapY);
  const spans = lines
    .map((line, index) => `<tspan x="0" y="${(index * lineHeight - (textHeight - fontSize) / 2).toFixed(1)}">${line.replace(/[&<>"]/g, (c) => XML_ESCAPE[c])}</tspan>`)
    .join('');

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<g transform="translate(${width / 2} ${height / 2}) rotate(${rotate})" fill="black" font-family="Inter, -apple-system, Segoe UI, sans-serif" font-size="${fontSize}" font-weight="500" text-anchor="middle">` +
    `<text dominant-baseline="central">${spans}</text>` +
    '</g></svg>'
  );
}

export const Watermark: React.FC<MerachWatermarkProps> = ({
  content = 'MERACH',
  rotate = -22,
  opacity = 0.08,
  fontSize = 13,
  gap = [96, 72],
  zIndex = 10,
  fullPage = false,
  children,
  className,
  style,
}) => {
  const mask = useMemo(() => {
    const lines = (Array.isArray(content) ? content : [content]).filter(Boolean);
    const angle = finiteOr(rotate, -22) % 360;
    const size = Math.max(1, finiteOr(fontSize, 13));
    const gapX = Math.max(0, finiteOr(gap[0], 96));
    const gapY = Math.max(0, finiteOr(gap[1], 72));
    return lines.length
      ? `url("data:image/svg+xml,${encodeURIComponent(buildTile(lines, angle, size, gapX, gapY).replace(/[\uD800-\uDFFF]/gu, '\uFFFD'))}")`
      : undefined;
  }, [content, rotate, fontSize, gap]);

  const maskStyle: CSSProperties = { zIndex, opacity: clamp(finiteOr(opacity, 0.08), 0, 1), maskImage: mask, WebkitMaskImage: mask };

  if (fullPage) {
    if (!mask) return null;
    return <div aria-hidden="true" className={cn('pointer-events-none fixed inset-0 select-none bg-[var(--foreground)]', className)} style={{ ...maskStyle, ...style }} />;
  }

  return (
    <div className={cn('relative', className)} style={style}>
      {children}
      {mask && <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none bg-[var(--foreground)]" style={maskStyle} />}
    </div>
  );
};

Watermark.displayName = 'Merach.Watermark';
