import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import {
  ArrowUp,
  ChevronRight,
  CircleHelp,
  Eye,
  EyeOff,
  List,
  Maximize2,
  RotateCcw,
  ShoppingBag,
  Truck,
} from 'lucide-react'
import {
  Button,
  Carousel,
  CarouselControls,
  Dialog,
  Image,
  InputNumber,
  Link,
  Price,
  StoreHeader,
  Tag,
} from '@/components/merach-ui'
import { capacityLb, dimensions } from './dimensions'
import {
  cents,
  originalCents,
  Compare,
  images,
  logo,
  Marker,
  Reviews,
  Section,
  sections,
  Setup,
  Support,
} from './content'
import { Details, Display, Fit, Resistance, Room, Stroke } from './experiences'
import './page.css'

const photos = [108, 109, 110, 111, 112, 113, 115]
const labels = [
  'RS3 rowing machine and interchangeable handles',
  'RS3 stroke extension',
  'Handle options',
  'Rowing modes',
  'Resistance levels',
  'MERACH app',
  `Frame dimensions: ${dimensions()}`,
]
function Gallery() {
  const [active, setActive] = useState(0)
  const [expanded, expand] = useState(false)
  const start = useRef<{ x: number; y: number } | null>(null)
  const thumbs = useRef<HTMLDivElement>(null)
  const gallery = useRef<HTMLDivElement>(null)
  const restore = useRef<'slide' | 'expand' | null>(null)
  // Carousel makes the outgoing slide inert. Return focus to the new slide
  // when navigating by keyboard or closing a preview opened from a photo.
  useLayoutEffect(() => {
    if (expanded || !restore.current) return
    const target = restore.current === 'slide' ? '.rs-slides [aria-hidden="false"] [role="button"]' : '.rs-expand'
    gallery.current?.querySelector<HTMLElement>(target)?.focus({ preventScroll: true })
    restore.current = null
  }, [active, expanded])
  function changeSlide(next: number) {
    if (!expanded && document.activeElement?.matches('.rs-slides [role="button"]')) restore.current = 'slide'
    setActive(next)
  }
  useEffect(() => {
    const row = thumbs.current
    if (!row || row.scrollWidth <= row.clientWidth) return
    const item = row.children[active] as HTMLElement
    const delta = item.getBoundingClientRect().left - row.getBoundingClientRect().left
    if (delta < 0 || delta + item.offsetWidth > row.clientWidth)
      row.scrollLeft += delta - (row.clientWidth - item.offsetWidth) / 2
  }, [active])
  return (
    <div className="rs-gallery" ref={gallery}>
      <div className="rs-stage">
        <div
          className="rs-swipe"
          onTouchStart={(event) => {
            const point = event.touches[0]
            start.current =
              !expanded && event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null
          }}
          onTouchCancel={() => {
            start.current = null
          }}
          onTouchEnd={(event) => {
            const origin = start.current
            start.current = null
            if (!origin || expanded) return
            const dx = event.changedTouches[0].clientX - origin.x
            const dy = event.changedTouches[0].clientY - origin.y
            if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4)
              changeSlide((active + photos.length + (dx < 0 ? 1 : -1)) % photos.length)
          }}
        >
          <Carousel
            ariaLabel="RS3 photos"
            activeIndex={active}
            onChange={changeSlide}
            className="rs-slides"
            showArrows={false}
            showDots={false}
            items={photos.map((id, i) => ({
              key: id,
              content: (
                <Image
                  src={images[id]}
                  alt={labels[i]}
                  height="100%"
                  className={i === 0 ? 'rs-product' : ''}
                  radius="none"
                  fit="contain"
                  lazy={false}
                  previewable
                  open={active === i && expanded}
                  onOpenChange={(open) => {
                    if (open) restore.current = 'slide'
                    expand(open)
                  }}
                />
              ),
            }))}
          />
        </div>
        <Button
          preset="nav"
          className="rs-expand"
          aria-label="Enlarge product image"
          aria-haspopup="dialog"
          onClick={() => {
            restore.current = 'expand'
            expand(true)
          }}
        >
          <Maximize2 />
        </Button>
        <CarouselControls
          count={photos.length}
          activeIndex={active}
          onChange={changeSlide}
          ariaLabel="Product image controls"
          labels={labels}
          previousLabel="Previous photo"
          nextLabel="Next photo"
        />
      </div>
      <div role="group" aria-label="Photo thumbnails" ref={thumbs} className="rs-thumbs">
        {photos.map((id, i) => (
          <Button
            key={id}
            variant="ghost"
            aria-label={'View image ' + (i + 1)}
            aria-pressed={active === i}
            onClick={() => setActive(i)}
          >
            <img src={images[id]} alt="" />
          </Button>
        ))}
      </div>
    </div>
  )
}

type OrderProps = { qty: number; add: () => void }
function Purchase({ qty, setQty, add }: OrderProps & { setQty: (value: number) => void }) {
  return (
    <Section id="shop">
      <div className="rs-purchase">
        <Gallery />
        <div className="rs-buy">
          <div className="rs-label">
            NovaRow series <span>/</span> MR-R26
          </div>
          <h1>NovaRow RS3</h1>
          <p className="rs-model">Double-Scull Magnetic Rower</p>
          <div className="rs-row rs-links">
            <Link standalone href="#reviews">
              15 reviews
            </Link>
            <Link standalone href="#spec">
              Specifications
            </Link>
          </div>
          <Price
            preset="pdp"
            symbol="$"
            price={cents / 100}
            originalPrice={originalCents / 100}
            tag={<Tag preset="savings">Save ${(originalCents - cents) / 100}</Tag>}
          />
          <p className="rs-copy rs-summary">
            Pull together, alternate sides or row one arm at a time with two independent handles.
          </p>
          <dl className="rs-facts">
            {[
              ['Arm sweep', '120°'],
              ['Levels', '16'],
              ['Capacity', capacityLb + ' lb'],
            ].map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className="rs-row rs-actions">
            <InputNumber
              preset="bag"
              id="quantity"
              ariaLabel="Quantity"
              decreaseLabel="Decrease"
              increaseLabel="Increase"
              value={qty}
              min={1}
              max={99}
              onChange={setQty}
            />
            <Button block preset="pdp" variant="outline" onClick={add}>
              Add to cart
            </Button>
          </div>
          <div className="rs-row rs-perks">
            <span>
              <Truck aria-hidden />
              Free shipping
            </span>
            <span>
              <RotateCcw aria-hidden />
              30-day trial
            </span>
            <Link standalone variant="brand" href="#fit">
              Check fit
              <ChevronRight size={16} aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </Section>
  )
}

function StickyOrder({ qty, add }: OrderProps) {
  const [past, setPast] = useState(false)
  useEffect(() => {
    // A single scroll can skip over the entire CTA without changing its
    // intersection state. Read its actual position after jumps and reflows.
    const actions = document.querySelector('#shop .rs-actions')!
    const toolbar = document.querySelector('.rs-tools')
    const sync = () => setPast(actions.getBoundingClientRect().bottom <= (toolbar?.clientHeight ?? 0))
    const observer = new ResizeObserver(sync)
    observer.observe(document.getElementById('shop')!)
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    sync()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [])
  return past ? (
    <aside aria-label="Quick purchase" className="rs-dock">
      <div className="mv3-wrap rs-row">
        <img src={images[108]} alt="" />
        <div className="rs-total">
          <a
            href="#quantity"
            aria-label={'Change quantity, ' + qty + ' selected'}
            onClick={(event) => {
              const field = document.getElementById('quantity')
              if (!field) return
              event.preventDefault()
              field.scrollIntoView({ block: 'center', behavior: 'instant' })
              field.focus({ preventScroll: true })
            }}
          >
            NovaRow RS3{qty > 1 ? ' × ' + qty : ''}
          </a>
          <Price preset="sticky" price={(cents * qty) / 100} symbol="$" aria-live="polite" />
        </div>
        <Button preset="sticky" variant="outline" onClick={add}>
          Add to cart
        </Button>
      </div>
    </aside>
  ) : null
}

type Panel = 'info' | 'menu' | 'bag' | null
function Bag({ count, clear, close }: { count: number; clear: () => void; close: () => void }) {
  return (
    <>
      <div className="rs-row rs-bag">
        {!!count && <img src={images[108]} alt="" />}
        <div>
          <h3 className="rs-sub">{count ? 'NovaRow RS3 × ' + count : 'Your bag is empty'}</h3>
          <Price preset="sticky" price={(cents * count) / 100} symbol="$" aria-live="polite" />
        </div>
      </div>
      <p>Preview only. No purchase will be made.</p>
      <div className="rs-bag-actions">
        <Button id="continue-browsing" preset="dialog" block onClick={close}>
          Continue browsing
        </Button>
        {!!count && (
          <Button
            preset="dialog"
            block
            variant="outline"
            onClick={() => {
              document.getElementById('continue-browsing')?.focus({ preventScroll: true })
              clear()
            }}
          >
            Clear bag
          </Button>
        )}
      </div>
    </>
  )
}

function ReviewTools({
  show,
  setShow,
  open,
}: {
  show: boolean
  setShow: (show: boolean) => void
  open: (panel: Panel) => void
}) {
  function toggleNotes() {
    // Hold the first visible module in place as earlier labels change height.
    const current = Array.from(document.querySelectorAll('main > section')).find(
      (el) => el.getBoundingClientRect().bottom > 144,
    )
    const reference = current?.querySelector('.rs-mark + *')
    if (!reference || window.scrollY < 60) {
      setShow(!show)
      return
    }
    const before = reference.getBoundingClientRect().top
    flushSync(() => setShow(!show))
    window.scrollBy({ top: reference.getBoundingClientRect().top - before, behavior: 'instant' })
  }
  return (
    <nav lang="zh-CN" aria-label="设计评审" className="rs-tools">
      <div className="rs-row mv3-wrap">
        <strong>
          R26<span> / 2027　设计评审</span>
        </strong>
        <Button size="sm" variant="ghost" icon={<List />} onClick={() => open('menu')}>
          模块目录
        </Button>
        <Button
          size="sm"
          variant="ghost"
          aria-pressed={show}
          icon={show ? <EyeOff /> : <Eye />}
          onClick={toggleNotes}
        >
          {show ? '隐藏标注' : '显示标注'}
        </Button>
        <Button size="sm" variant="ghost" aria-label="说明" icon={<CircleHelp />} onClick={() => open('info')}>
          <span>说明</span>
        </Button>
      </div>
    </nav>
  )
}
const nav = sections.map(([id, , , label, keywords]) => ({ href: '#' + id, label, keywords }))
const clean = new URLSearchParams(location.search).get('view') === 'clean'
function Page() {
  const [show, setShow] = useState(!clean)
  const [panel, open] = useState<Panel>(null)
  const [qty, setQty] = useState(1)
  const [count, setCount] = useState(0)
  function add() {
    setCount((previous) => previous + qty)
    open('bag')
  }
  const close = () => open(null)
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])
  return (
    <div className={'rs-page' + (show ? ' rs-annotated' : '') + (clean ? ' rs-clean' : '')}>
      {!clean && <ReviewTools show={show} setShow={setShow} open={open} />}
      <StoreHeader
        logo={<img src={logo} alt="MERACH" />}
        homeHref="#shop"
        items={[nav[2], nav[4], nav[10], nav[13]]}
        menuItems={nav}
        searchPlaceholder="Search RS3 features and support"
        searchTitle="Search this page"
        emptyText="No matching sections"
        bag={{ label: 'Open bag', count, icon: <ShoppingBag />, onClick: () => open('bag') }}
      />
      <main>
        <Purchase qty={qty} setQty={setQty} add={add} />
        <Section id="hero">
          <Image
            src={images[142]}
            alt="RS3 double scull rowing machine"
            aspectRatio="5/2"
            fit="contain"
            radius="md"
            previewable
          />
        </Section>
        <Stroke />
        <Details />
        <Room />
        <Fit />
        <Resistance />
        <Section id="original">
          <div className="rs-pair">
            <Image
              src={images[144]}
              alt="Workout variations"
              aspectRatio="1"
              fit="contain"
              radius="md"
              previewable
            />
            <Image
              src={images[145]}
              alt={`Folding and frame. Open: ${dimensions()}. Folded: ${dimensions(true)}.`}
              aspectRatio="1"
              fit="contain"
              radius="md"
              previewable
            />
          </div>
        </Section>
        <Display />
        <Setup />
        <Compare />
        <Reviews />
        <Support />
      </main>
      <footer className="rs-foot">
        <div className="mv3-wrap rs-row">
          <img src={logo} alt="MERACH" />
          <span>US design preview · No checkout</span>
          <Link standalone variant="quiet" href="#shop">
            Back to top <ArrowUp size={16} aria-hidden />
          </Link>
        </div>
      </footer>
      <StickyOrder qty={qty} add={add} />
      <Dialog
        preset="store"
        position="bottom"
        showActions={false}
        closeLabel="Close"
        open={!!panel}
        onClose={close}
        title={panel === 'bag' ? 'Your bag' : panel === 'menu' ? '模块目录' : '评审说明'}
      >
        {panel === 'bag' ? (
          <Bag count={count} clear={() => setCount(0)} close={close} />
        ) : panel === 'menu' ? (
          <div className="rs-directory" lang="zh-CN">
            {sections.map(([id, kind, note]) => (
              <Link standalone key={id} variant="quiet" href={'#' + id} onClick={close}>
                <Marker kind={kind} />
                {note}
              </Link>
            ))}
          </div>
        ) : (
          <p lang="zh-CN">
            蓝色为六个创新组件，橙色为原页素材或参数，绿色为组件库标准模块。轨迹、净空、音效及屏幕界面均为示意。价格为快照，购物袋仅作演示。兼容查询只判断功能类型。
          </p>
        )}
      </Dialog>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<Page />)
