import { useEffect, useRef, useState } from 'react';
import {
  Activity, Armchair, BatteryCharging, BicepsFlexed, Bluetooth, Cast,
  CircleDot, Droplet, FoldVertical, Footprints, Grip, ListChecks, Magnet, Map, Monitor, MoveVertical,
  NotebookPen, RefreshCw, Ruler, Settings2, SlidersHorizontal, Smartphone, Volume2, Weight, Wrench,
  type LucideIcon,
} from 'lucide-react';

const icons: Record<string, LucideIcon> = {
  '16 magnetic levels': Magnet,
  'App-controlled resistance': Smartphone,
  'Dual slide rails': Ruler,
  'Live stroke rate': Activity,
  '180° folding frame': FoldVertical,
  'Leak-resistant tank': Droplet,
  'Bluetooth tracking': Bluetooth,
  'Transport wheels': CircleDot,
  '15 L water tank': Droplet,
  'Upright storage': MoveVertical,
  'Backlit LCD': Monitor,
  'Raised seat rail': MoveVertical,
  'Offline workout log': NotebookPen,
  'MERACH App sync': RefreshCw,
  'Contoured seat': Armchair,
  '2-inch pedal straps': Footprints,
  'Wireless streaming': Cast,
  '350 lb capacity': Weight,
  'Tool-free disassembly': Wrench,
  'Self-powered console': BatteryCharging,
  'Anti-glare LCD': Monitor,
  'Cast aluminum rail': Ruler,
  'Up to 80 lb resistance': BicepsFlexed,
  'Single-arm rowing': BicepsFlexed,
  'Bluetooth workouts': Bluetooth,
  'Up to 88 lb resistance': BicepsFlexed,
  'Handle controls': Grip,
  '51.2-inch rail': Ruler,
  'Up to 130 lb resistance': BicepsFlexed,
  'Auto resistance': SlidersHorizontal,
  'LED workout display': Monitor,
  'Kinomap compatible': Map,
  'Wireless casting': Cast,
  'Swivel screen': Monitor,
  'Bluetooth workout log': Bluetooth,
  '3 automatic modes': Settings2,
  'Quiet belt drive': Volume2,
  'Screen mirroring': Cast,
};

interface HighlightStripProps {
  items: string[];
  id: string;
  productName: string;
}

export function RowerHighlightStrip({ items, id, productName }: HighlightStripProps) {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ previous: false, next: false });

  useEffect(() => {
    const list = track.current;
    if (!list) return;
    const update = () => {
      const previous = list.scrollLeft > 1;
      const next = list.scrollWidth - list.clientWidth - list.scrollLeft > 1;
      setEdges(state => state.previous === previous && state.next === next ? state : { previous, next });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(list);
    for (const item of list.children) observer.observe(item);
    list.addEventListener('scroll', update, { passive: true });
    return () => {
      list.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, [items]);

  useEffect(() => {
    if (window.location.hash === '#' + id) {
      const frame = requestAnimationFrame(() => track.current?.scrollIntoView({ block: 'center', behavior: 'instant' }));
      return () => cancelAnimationFrame(frame);
    }
  }, [id]);

  function step(direction: number) {
    const list = track.current;
    if (list) list.scrollBy({ left: direction * list.clientWidth * 0.7 });
  }

  return (
    <div className="rower-highlight-strip" data-previous={edges.previous} data-next={edges.next}>
      <ul className="rower-highlight-track" id={id} ref={track} tabIndex={0}
        aria-label={`Product highlights for ${productName}`}
        onKeyDown={event => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            step(event.key === 'ArrowRight' ? 1 : -1);
          }
        }}>
        {items.map(label => {
          const Icon = icons[label] ?? ListChecks;
          return <li key={label}><Icon size={16} strokeWidth={1.75} aria-hidden="true" />{label}</li>;
        })}
      </ul>
    </div>
  );
}
