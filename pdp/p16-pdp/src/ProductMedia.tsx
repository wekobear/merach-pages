import { createElement, lazy } from 'react';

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
