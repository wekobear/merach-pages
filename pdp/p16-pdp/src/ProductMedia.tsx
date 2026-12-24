import { createElement, lazy, memo, Suspense, useState } from 'react';
import { Box, Image as ImageIcon, Play, ScanSearch, Shield } from 'lucide-react';
import { Image, Tabs } from '@/components/merach-ui';
import { GalleryThumbnails } from './Sections';
import { PRODUCT_GALLERY as products, DETAIL_GALLERY as details, type VariantKey } from './data';

const views = [
  { key: 'product', label: <><ImageIcon size={14} aria-hidden/>Product</> },
  { key: 'details', label: <><ScanSearch size={14} aria-hidden/>Details</> },
  { key: 'video', label: <><Play size={14} aria-hidden/>Video</> },
  { key: 'ar', label: <><Box size={14} aria-hidden/>3D / AR</> },
];
export const P16_VIDEO = 'https://merachfit.com/cdn/shop/videos/c/vp/a7ab81e74f2b4756bb587b20fe329225/a7ab81e74f2b4756bb587b20fe329225.HD-720p-3.0Mbps-99449404.mp4?v=0';
export const P16_VIDEO_POSTER = 'https://merachfit.com/cdn/shop/files/preview_images/a7ab81e74f2b4756bb587b20fe329225.thumbnail.0000000000.jpg?width=800';

export const RoomModel = lazy(async () => {
  await import('@google/model-viewer');
  return { default: () => createElement('model-viewer', {
    src: './assets/p16-preview.glb', alt: 'P16 photo-reference 3D model', 'camera-controls': true,
    ar: true, 'ar-modes': 'webxr scene-viewer quick-look', 'camera-orbit': '-28deg 76deg auto',
    'touch-action': 'pan-y', 'shadow-intensity': '0.6', style: { width: '100%', height: '100%' },
  }) };
});

export const ProductMedia = memo(function ProductMedia({ variant }: { variant: VariantKey }) {
  const [view, setView] = useState('product');
  const [product, setProduct] = useState(variant === 'elite' ? 1 : 0);
  const [detail, setDetail] = useState(0);
  const isProduct = view === 'product';
  const gallery = isProduct ? products : details;
  const current = isProduct ? product : detail;
  const isImage = isProduct || view === 'details';
  const panel = (
    <>
      <div className="relative flex aspect-[4/3.6] items-center justify-center overflow-hidden rounded-[6px] bg-[#F6F6F6]">
        {isImage && !gallery[current] && <span role="status">No photos available</span>}
        {isImage && gallery[current] && <Image key={gallery[current].src} src={gallery[current].src} alt={gallery[current].alt}
          fit="contain" height="100%" radius="none" lazy={false} previewable
          className={`h-full w-full [--merach-gray-1:#F6F6F6] ${isProduct ? 'p-3 sm:p-5 [&_img]:mix-blend-multiply' : ''}`} />}
        {isProduct && <span className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-[4px] border border-[#E5E5EA] bg-white px-2.5 py-1.5 text-xs font-semibold text-black">
          <Shield size={14} className="text-[#0077A8]"/> ASTM lab tested</span>}
        {view === 'video' && <video controls playsInline preload="metadata" poster={P16_VIDEO_POSTER} className="h-full w-full bg-black object-contain" aria-label="MERACH P16 product video" src={P16_VIDEO}/>}
        {view === 'ar' && <Suspense fallback={<span role="status" className="text-sm text-[#5F646A]">Loading 3D preview…</span>}><RoomModel/></Suspense>}
      </div>
      {isImage && gallery[current] && <div className="mt-3 overflow-x-auto"><div className="mx-auto flex w-max gap-2 [&_button]:shrink-0">
        <GalleryThumbnails gallery={gallery} active={current} onSelect={isProduct ? setProduct : setDetail}/>
      </div></div>}
      {view === 'ar' && <p className="mt-2 text-center text-xs text-[#5F646A]">Drag to rotate · Approximate preview model. Use the specifications to check fit.</p>}
    </>
  );
  // Keep all four ARIA targets mounted, loading only the selected media.
  const items = views.map(item => ({ ...item, content: item.key === view ? panel : null }));
  return (
    <div className="p16-product-media min-w-0 lg:col-span-7">
      <Tabs variant="pill" ariaLabel="Product media views" value={view} onChange={setView} items={items}
        className="p16-media-controls"/>
    </div>
  );
});
