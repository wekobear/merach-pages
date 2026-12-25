import type { Accessory, AccessoryOption } from './data';

type View = [file: string, alt: string];
type Artwork = {
  kind: string;
  photo: string;
  name?: string;
  shortName?: string;
  description?: string;
  views: [View, View];
};

// Figma thumbnails for the rows, with two extra views from each MERACH product gallery.
export const artwork: Record<string, Artwork> = {
  '50794492887215': {
    kind: 'bench', shortName: 'P18 Adjustable Weight Bench', photo: '97f8d5522ad251f3.png',
    views: [['bench-workout', 'Chest-supported dumbbell row'], ['bench-adjustment', 'Backrest adjustment pin']],
  },
  '50803502842031': {
    kind: 'plates', photo: '0716ebb0cae3bf54.png', name: 'Color Bumper Plates – Pair',
    views: [['plates-thickness', 'Plate thickness by weight'], ['plates-sizing', 'Plate sizes and weights']],
  },
  '50811797799087': {
    kind: 'floor', shortName: 'Interlocking Gym Floor Tiles', photo: 'f9e0eb4ea21d76c6.png',
    views: [['floor-assembly', 'Tile and ramp layout'], ['floor-seam', 'Interlocking tile seams']],
  },
  '50802837520559': {
    kind: 'bar', photo: '2d7485cc882ffe8b.png', name: 'Performance Olympic Barbell',
    views: [['bar-sleeve', 'Barbell sleeve and collar'], ['bar-grip', 'Knurled grip detail']],
  },
  '46968350310575': {
    kind: 'walking', photo: '1bc223f67a5b6e7a.png',
    description: 'Use the magnetic remote to adjust your speed or choose from 12 incline levels as you walk.',
    views: [['walking-remote', 'Magnetic remote control'], ['walking-storage', 'Moving the walking pad for storage']],
  },
  '44061212115119': {
    kind: 'rower', shortName: 'NovaRow R50 Pro Air Rower', photo: '7f6def6b7677c439.png',
    views: [['rower-workout', 'Air rower in use'], ['rower-storage', 'Upright storage position']],
  },
  '45777037197487': {
    kind: 'bike', shortName: 'S29 Eco Exercise Bike', photo: '45cedb376c5ed2a8.png',
    views: [['bike-details', 'Adjustable saddle and bottle holders'], ['bike-workout', 'Indoor cycling workout']],
  },
};

export const addonName = (item: Accessory) => artwork[item.id]?.name ?? item.name;
export const asset = (file: string) => `./assets/plan-one/${file}`;

export function addonGallery(item: Accessory, sku: AccessoryOption) {
  const { kind, views } = artwork[item.id];
  // Start on the chosen SKU, even when the shopper has only browsed its options.
  const images: View[] = [[sku.id, [addonName(item), sku.note].filter(Boolean).join(', ')]];
  if (sku.id === '46968350277807') {
    images.push(['walking-workout', 'Walking pad in use'], ['walking-home', 'Inclined deck in a home gym']);
  } else if (kind === 'plates' && sku.attributes?.Color === 'Black') {
    images.push(...views.map(([file, alt]): View => ['black-' + file, alt]));
  } else {
    images.push(...views);
  }
  return images.map(([file, alt]) => ({ src: asset(`addons/${file}.webp`), alt }));
}
