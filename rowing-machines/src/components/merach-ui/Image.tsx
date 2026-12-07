import { useState } from 'react';
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { ImageOff, X } from 'lucide-react';
import { Modal } from './Modal';
import { cn, useControllableState, type MerachCommonProps } from './utils';

/* Image with lazy loading, placeholder / fallback states, caption and optional full-screen preview. */

export type MerachImageFit = 'cover' | 'contain' | 'fill' | 'none';
export type MerachImageRadius = 'none' | 'sm' | 'md' | 'full';

const FIT_CLASS: Record<MerachImageFit, string> = {
  cover: 'object-cover',
  contain: 'object-contain',
  fill: 'object-fill',
  none: 'object-none',
};

const RADIUS_CLASS: Record<MerachImageRadius, string> = {
  none: '',
  sm: 'rounded-[4px]',
  md: 'rounded-[6px]',
  full: 'rounded-full',
};

export interface MerachImageProps extends MerachCommonProps {
  src: string;
  /** Alternative text; empty marks the image as decorative. @default "" */
  alt?: string;
  /** Intrinsic width in pixels, or any CSS width. */
  width?: number | string;
  /** Intrinsic height in pixels, or any CSS height. */
  height?: number | string;
  /** CSS aspect-ratio of the frame, e.g. `16 / 9` or `"4 / 3"`. */
  aspectRatio?: number | string;
  /** @default "cover" */
  fit?: MerachImageFit;
  /** @default "sm" */
  radius?: MerachImageRadius;
  /** Lazy-load offscreen images. @default true */
  lazy?: boolean;
  /** Rendered in place of the image when it fails to load. */
  fallback?: ReactNode;
  /** Rendered over the frame until the image has loaded. */
  placeholder?: ReactNode;
  /** Caption rendered below the image. */
  caption?: ReactNode;
  /** Open a full-screen preview on click / Enter / Space. */
  previewable?: boolean;
  /** Controlled preview open state. */
  open?: boolean;
  /** @default false */
  defaultOpen?: boolean;
  /** Fired when the preview opens or closes. */
  onOpenChange?: (open: boolean) => void;
}

export const Image: React.FC<MerachImageProps> = ({
  src,
  alt = '',
  width,
  height,
  aspectRatio,
  fit = 'cover',
  radius = 'sm',
  lazy = true,
  fallback,
  placeholder,
  caption,
  previewable = false,
  open,
  defaultOpen,
  onOpenChange,
  className,
  style,
}) => {
  const [previewOpen, setPreviewOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    finalValue: false,
    onChange: onOpenChange,
  });

  const openPreview = () => setPreviewOpen(true);
  const openOnKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openPreview();
    }
  };
  const frameStyle: CSSProperties = {
    width,
    height,
    aspectRatio: aspectRatio === undefined ? undefined : String(aspectRatio),
  };

  return (
    <figure className={cn('m-0 flex flex-col gap-2', className)} style={style}>
      <div
        aria-haspopup={previewable ? 'dialog' : undefined}
        role={previewable ? 'button' : undefined}
        tabIndex={previewable ? 0 : undefined}
        aria-label={previewable ? (alt ? `Preview ${alt}` : 'Preview image') : undefined}
        onClick={previewable ? (event) => {
          event.currentTarget.focus({ preventScroll: true });
          openPreview();
        } : undefined}
        onKeyDown={previewable ? openOnKey : undefined}
        className={cn(
          'relative block w-full overflow-hidden bg-[var(--merach-gray-1)]',
          RADIUS_CLASS[radius],
          previewable && 'cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]',
        )}
        style={frameStyle}
      >
        <ImageBody key={src} src={src} alt={alt} fit={fit} lazy={lazy} placeholder={placeholder} fallback={fallback} />
      </div>
      {caption ? (
        <figcaption className="text-sm leading-5 text-[var(--merach-gray-7)] dark:text-[var(--muted)]">
          {caption}
        </figcaption>
      ) : null}
      {previewable && previewOpen ? (
        <Modal
          open
          onDismiss={() => setPreviewOpen(false)}
          aria-label="Image preview"
          className="fixed inset-0 m-0 flex h-full max-h-none w-full max-w-none items-center justify-center border-0 bg-black/80 p-6 outline-none"
        >
          <img
            src={src}
            alt={alt}
            className="max-h-full max-w-full rounded-[6px] object-contain"
          />
          <button
            type="button"
            aria-label="Close preview"
            onClick={() => setPreviewOpen(false)}
            className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </Modal>
      ) : null}
    </figure>
  );
};

type ImageStatus = 'loading' | 'loaded' | 'error';

function ImageBody({
  src,
  alt,
  fit,
  lazy,
  placeholder,
  fallback,
}: Pick<MerachImageProps, 'src' | 'alt' | 'lazy' | 'placeholder' | 'fallback'> & { fit: MerachImageFit }) {
  const [status, setStatus] = useState<ImageStatus>('loading');

  if (status === 'error') {
    return (
      <div role={alt ? 'img' : undefined} aria-label={alt || undefined} className="flex h-full w-full min-h-24 items-center justify-center bg-[var(--merach-gray-1)] text-[var(--muted)]">
        {fallback ?? <ImageOff className="size-8" aria-hidden="true" />}
      </div>
    );
  }

  return (
    <>
      {status === 'loading' ? (
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden" aria-hidden="true">
          {placeholder ?? <div className="absolute inset-0 animate-pulse bg-[var(--merach-gray-1)]" />}
        </div>
      ) : null}
      <img
        src={src}
        alt={alt}
        loading={lazy ? 'lazy' : 'eager'}
        decoding="async"
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('error')}
        className={cn(
          'block h-full w-full transition-opacity duration-300',
          FIT_CLASS[fit],
          status === 'loading' && 'opacity-0',
        )}
      />
    </>
  );
}

Image.displayName = 'Merach.Image';
