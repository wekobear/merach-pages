import { memo, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Image, Tabs } from '@/components/merach-ui';
import { DETAIL_GALLERY, PRODUCT_GALLERY, type VariantKey } from './data';
import { P16_VIDEO, P16_VIDEO_POSTER, RoomModel } from './ProductMedia';
import './plan-one-gallery.css';

const assets = './assets/plan-one/';
const photos = ['e0fcefbed13b18a5.png', 'c334cd7a5968ec58.png', '2f5d85dd5da6a1e3.png', '077009f173b109ea.png']
  .map((file, index) => ({ src: assets + file, thumb: assets + file, alt: PRODUCT_GALLERY[index]?.alt ?? `P16 product photo ${index + 1}` }));

function graphic(mobile: string, desktop: string) {
  return <picture>
    <source media="(min-width: 960px)" srcSet={assets + desktop} />
    <img src={assets + mobile} alt="" />
  </picture>;
}

const views = [
  { key: 'product', label: <>{graphic('caea67c564549ca0.svg', 'f9ff2b41a667b3ba.svg')}Product</> },
  { key: 'details', label: <>{graphic('69282c4a82b87a21.svg', '818d4129e316c554.svg')}Details</> },
  { key: 'video', label: <>{graphic('5017a70aa034299d.svg', '4a2db2b3043bea43.svg')}Video</> },
  { key: 'ar', label: <>{graphic('69b4aad75f12d098.svg', '66319910e59f6e81.svg')}3D / AR</> },
];

export default memo(function PlanOneGallery({ variant }: { variant: VariantKey }) {
  const [view, setView] = useState('product');
  const [product, setProduct] = useState(variant === 'elite' ? 1 : 0);
  const [detail, setDetail] = useState(0);
  const [zoom, setZoom] = useState(false);
  const start = useRef<number | null>(null);
  const swiped = useRef(false);
  const thumbs = useRef<HTMLDivElement>(null);
  const isProduct = view === 'product';
  const isPhoto = isProduct || view === 'details';
  const gallery = isProduct ? photos : DETAIL_GALLERY;
  const index = isProduct ? product : detail;
  const select = isProduct ? setProduct : setDetail;
  const current = gallery[index];

  // Reveal the active detail without scrolling the whole page on a short screen.
  useLayoutEffect(() => {
    const strip = thumbs.current;
    const thumb = strip?.children[index];
    if (!strip || !(thumb instanceof HTMLElement)) return;
    const right = thumb.offsetLeft + thumb.offsetWidth;
    if (thumb.offsetLeft < strip.scrollLeft) strip.scrollLeft = thumb.offsetLeft;
    else if (right > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = right - strip.clientWidth;
  }, [view, index]);

  const step = (direction: number) => select((index + direction + gallery.length) % gallery.length);

  const panel = (
    <>
      <div className="p16-gallery-stage">
        {isPhoto && !current && <span role="status">No photos available</span>}
        {isPhoto && current && <>
          <div className="absolute inset-0 touch-pan-y touch-pinch-zoom"
            onPointerDown={event => {
              swiped.current = false;
              start.current = event.isPrimary && event.pointerType === 'touch' ? event.clientX : null;
            }}
            onPointerCancel={() => { start.current = null; }}
            onPointerUp={event => {
              if (start.current === null || zoom) return;
              const distance = event.clientX - start.current;
              start.current = null;
              if (Math.abs(distance) > 40) {
                swiped.current = true;
                step(distance < 0 ? 1 : -1);
              }
            }}
            onClickCapture={event => { if (swiped.current && event.detail) event.stopPropagation(); }}>
            <Image src={current.src} alt={current.alt} fit="contain" height="100%" radius="none"
              lazy={false} previewable open={zoom} onOpenChange={setZoom}
              className={isProduct ? 'p16-gallery-photo h-full' : 'h-full'} />
          </div>
          {isProduct ? (
            <span className="p16-gallery-badge">
              {graphic('31a5f4fd244a6c2e.svg', '19007b38b99b8728.svg')}ASTM lab tested
            </span>
          ) : <>
            <button type="button" aria-label="Previous detail photo" className="p16-gallery-previous" onClick={() => step(-1)}>
              <ChevronLeft size={20} aria-hidden />
            </button>
            <button type="button" aria-label="Next detail photo" className="p16-gallery-next" onClick={() => step(1)}>
              <ChevronRight size={20} aria-hidden />
            </button>
          </>}
          <button type="button" className="p16-gallery-zoom" aria-label="Zoom image" aria-haspopup="dialog" onClick={() => setZoom(true)}>
            {graphic('da49fb2b7d7c7a84.svg', 'f1201c12c222648d.svg')}
          </button>
        </>}
        {view === 'video' && <video className="absolute inset-0 size-full bg-black object-contain" controls playsInline
          preload="metadata" poster={P16_VIDEO_POSTER} src={P16_VIDEO} aria-label="MERACH P16 product video" />}
        {view === 'ar' && <Suspense fallback={<span role="status">Loading 3D preview…</span>}><RoomModel /></Suspense>}
      </div>
      {isPhoto && current && <div className="p16-gallery-strip" key={view} ref={thumbs}>
        {gallery.map(({ thumb, alt }, i) => (
          <button key={thumb} type="button" aria-label={`View ${alt}`} aria-pressed={i === index} onClick={() => select(i)}>
            <img src={thumb} loading="lazy" alt="" className={isProduct ? 'mix-blend-multiply' : undefined} />
          </button>
        ))}
      </div>}
      {view === 'ar' && <p className="text-center text-xs text-[#515156]">Drag to rotate · Approximate model. Check specifications for dimensions.</p>}
    </>
  );
  // Keep all four ARIA targets mounted, loading only the selected media.
  const items = views.map(item => ({ ...item, content: item.key === view ? panel : null }));
  return (
    <div className="p16-gallery">
      <Tabs items={items} variant="pill" ariaLabel="Product media views" value={view} onChange={setView} className="p16-gallery-tabs" />
    </div>
  );
});
