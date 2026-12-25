import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Pause, Play, RotateCw, Volume2 } from 'lucide-react'
import { Button, Card, Image, ImageHotspots, InputNumber, Select, Slider } from '@/components/merach-ui'
import { clamp, decimalPlaces, parseDecimal } from '@/components/merach-ui/utils'
import { capacityLb, dimensions, frame, mmPerFoot } from './dimensions'
import { Choice, Heading, images, Section, sounds } from './content'

function StrokeDiagram({ mode, playing }: { mode: number; playing: boolean }) {
  const svg = useRef<SVGSVGElement>(null)
  const [tick, setTick] = useState(16)
  // Keep the angle when paused. Avoid running an animation on the rest of this long page.
  useEffect(() => {
    if (!playing) return
    let timer: number | undefined
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer)
      if (entry.isIntersecting) timer = window.setInterval(() => setTick((t) => (t + 1) % 80), 32)
    })
    observer.observe(svg.current!)
    return () => {
      observer.disconnect()
      clearInterval(timer)
    }
  }, [playing])
  const t = (1 - Math.cos((tick * Math.PI) / 40)) / 2
  return (
    <svg ref={svg} viewBox="0 0 480 320" role="img" aria-label="Illustrative overhead stroke animation">
      <defs>
        <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="#ffffff13" />
        </pattern>
      </defs>
      <rect width="480" height="320" fill="url(#grid)" />
      <path stroke="#35414c" strokeWidth="34" strokeLinecap="round" d="M240 44V284M172 48H308" />
      <path stroke="#708090" strokeWidth="4" strokeLinecap="round" d="M232 68V284M248 68V284" />
      {[-1, 1].map((side) => {
        const phase = side === 1 && mode === 2 ? 0 : side === 1 && mode === 1 ? 1 - t : t
        const x = 240 + side * (56 + (mode === 3 ? 0 : 320 * phase * (1 - phase)))
        const y = 76 + 144 * phase
        return (
          <g key={side}>
            <path
              d={
                'M' +
                (240 + side * 56) +
                ' 76 Q' +
                (240 + side * (mode === 3 ? 56 : 216)) +
                ' 148 ' +
                (240 + side * 56) +
                ' 220'
              }
              stroke="var(--merach-primary)"
              fill="none"
              strokeDasharray="5 6"
              strokeWidth="2"
            />
            <path
              d={
                'M' +
                (240 + side * 48) +
                ' 232 L' +
                (240 + side * (84 + phase * 36)) +
                ' ' +
                (144 + 112 * phase) +
                ' L' +
                x +
                ' ' +
                y
              }
              stroke="#bcc7d2"
              strokeWidth="16"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <circle cx={x} cy={y} r="16" fill="var(--merach-primary)" opacity=".2" />
            <circle cx={x} cy={y} r="9" fill="var(--merach-primary)" />
          </g>
        )
      })}
      <ellipse cx="240" cy="244" rx="68" ry="28" fill="#8291a0" />
      <circle cx="240" cy="236" r="32" fill="white" />
      {mode === 3 && (
        <path stroke="var(--merach-primary)" strokeWidth="8" d={'M184 ' + (76 + 144 * t) + 'h112'} />
      )}
    </svg>
  )
}
export function Stroke() {
  const [mode, setMode] = useState(0)
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  return (
    <Section id="stroke" tone="rs-ink">
      <div className="rs-columns">
        <div className="rs-stack">
          <Heading label="01 / Stroke explorer">
            Two handles.
            <br />
            Three ways to row.
          </Heading>
          <Choice
            name="Hand path"
            labels={['Together', 'Alternate', 'Single', 'Bar']}
            value={mode}
            onChange={setMode}
          />
          <p className="rs-copy rs-explain" aria-live="polite">
            {
              [
                'Pull both handles out and back together.',
                'One hand pulls as the other returns.',
                'Keep one handle still and trace an arc with the other.',
                'Compare a conventional fixed bar. Both hands follow parallel paths.',
              ][mode]
            }
          </p>
          <Button variant="white" icon={playing ? <Pause /> : <Play />} onClick={() => setPlaying(!playing)}>
            {playing ? 'Pause motion' : 'Play motion'}
          </Button>
        </div>
        <figure className="rs-figure">
          <StrokeDiagram mode={mode} playing={playing} />
          <figcaption>Overhead hand paths · Illustration only</figcaption>
        </figure>
      </div>
    </Section>
  )
}

const parts = [
  {
    key: 'holder',
    x: 88,
    y: 38,
    title: 'Device holder',
    description: 'Keep your tablet above the LCD so your workout data stays in view.',
    image: images[152],
    imageAlt: 'RS3 tablet holder',
  },
  {
    key: 'seat',
    x: 41,
    y: 58,
    title: 'Padded seat',
    description: 'A contoured PU foam seat slides along the rail with each stroke.',
    image: images[150],
    imageAlt: 'Contoured seat',
  },
  {
    key: 'straps',
    x: 80,
    y: 58,
    title: 'Foot straps',
    description: 'Adjust each strap separately for a secure fit over your shoes.',
    image: images[153],
    imageAlt: 'Adjustable foot rest',
  },
]
export function Details() {
  return (
    <Section id="detail">
      <Heading label="Closer look">From seat to screen.</Heading>
      <p className="rs-copy rs-hint">Select a blue point to explore the details.</p>
      <ImageHotspots
        className="rs-map"
        src={images[108]}
        alt="RS3 rowing machine with three selectable components"
        points={parts}
        defaultValue="holder"
      />
    </Section>
  )
}

// InputNumber defaults to whole steps. Match the draft precision before its
// Enter/blur handler commits, while keeping +/- increments of one unit.
function useMeasurement(ariaLabel: string, initial: number, max: number) {
  const [value, setValue] = useState(initial)
  const [draft, setDraft] = useState<number>()
  const current = draft ?? value
  const digits = Math.max(decimalPlaces(value), decimalPlaces(current))
  const endEdit = () => setDraft(undefined)
  const field = (
    <div
      onInput={({ target }) => {
        if (!(target instanceof HTMLInputElement)) return
        const n = parseDecimal(target.value)
        setDraft(n === undefined ? undefined : clamp(n, 1, max))
      }}
      onBlur={endEdit}
      onClick={({ target }) => {
        // A step can return to the prior value, in which case onChange is skipped.
        if (target instanceof Element && target.closest('button')) endEdit()
      }}
      onKeyDown={(event) => {
        if (!event.nativeEvent.isComposing && ['Enter', 'Escape', 'ArrowUp', 'ArrowDown'].includes(event.key))
          endEdit()
      }}
    >
      <InputNumber
        ariaLabel={ariaLabel}
        decreaseLabel="Decrease"
        increaseLabel="Increase"
        min={1}
        max={max}
        value={value}
        digits={digits}
        style={String(current).length > 5 ? { width: Math.min(188, 96 + 9 * String(current).length) } : undefined}
        onChange={(next) => {
          setValue(next)
          endEdit()
        }}
      />
    </div>
  )
  return [current, field] as const
}

export function Room() {
  const [width, widthField] = useMeasurement('Room width in feet', 8, 40)
  const [length, lengthField] = useMeasurement('Room length in feet', 10, 40)
  const [rotated, rotate] = useState(false)
  const [view, setView] = useState(0)
  const neededWidth = (rotated ? frame.length : frame.width) / mmPerFoot
  const neededLength = (rotated ? frame.width : frame.length) / mmPerFoot
  const fits = width >= neededWidth && length >= neededLength
  // Include the full frame and the illustrative oar arcs even in a tiny room.
  const scale = Math.min(380 / Math.max(width, neededWidth, 5), 288 / Math.max(length, neededLength, 5))
  const w = width * scale,
    h = length * scale
  return (
    <Section id="room" tone="rs-soft">
      <div className="rs-columns">
        <div className="rs-stack">
          <Heading label="02 / Room planner">Where will you row?</Heading>
          <div className="rs-row rs-dimensions">
            <div>
              Width (ft)
              {widthField}
            </div>
            <div>
              Length (ft)
              {lengthField}
            </div>
          </div>
          <Choice name="Layout" labels={['Frame', 'Rowing', 'Folded']} value={view} onChange={setView} />
          <div className="rs-result">
            <strong>{dimensions(view === 2)}</strong>
            <p className="rs-copy" aria-live="polite">
              {fits
                ? 'The frame fits. ' +
                  (view === 2 ? 'Folding lowers the height only.' : 'Allow extra clearance for your arms.')
                : 'The frame extends outside the room.'}
            </p>
          </div>
          <Button variant="outline" icon={<RotateCw />} onClick={() => rotate(!rotated)}>
            Rotate 90°
          </Button>
        </div>
        <figure className="rs-figure">
          <svg
            viewBox="-236 -188 472 376"
            role="img"
            aria-label={
              width + ' by ' + length + ' foot room with ' + (rotated ? 'horizontal' : 'vertical') + ' rower'
            }
          >
            <defs>
              <pattern id="feet" width={scale} height={scale} x={-w / 2} y={-h / 2} patternUnits="userSpaceOnUse">
                <path d={'M' + scale + ' 0H0V' + scale} stroke="#e0e6eb" strokeWidth="1.5" fill="none" />
              </pattern>
            </defs>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="white" />
            <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="url(#feet)" stroke="#788690" strokeWidth="2" />
            <g textAnchor="middle" fontSize="16" fill="#46535b" fontWeight="500">
              <text y={-h / 2 - 16}>{width} ft</text>
              <text transform={'translate(' + (-w / 2 - 16) + ' 0) rotate(-90)'}>{length} ft</text>
            </g>
            <g transform={'rotate(' + (rotated ? 90 : 0) + ') scale(' + scale / mmPerFoot + ')'}>
              <rect
                x={-frame.width / 2}
                y={-frame.length / 2}
                width={frame.width}
                height={frame.length}
                fill={fits ? '#d4f3ff' : '#ffd9cb'}
                stroke={fits ? '#0077a8' : '#b93812'}
                strokeWidth="10"
              />
              <path
                stroke="#101820"
                strokeLinecap="round"
                strokeWidth="72"
                d="M0-680V688M-300-580H300M-256 628H256"
              />
              <rect x="-160" y="-700" width="320" height="416" rx="100" fill="#34414a" />
              <rect x="-180" y="88" width="360" height="280" rx="52" fill="#34414a" />
              {view === 1 && (
                <path
                  d="M-220-460Q-1200-120-420 420M220-460Q1200-120 420 420"
                  stroke="#0077A8"
                  strokeWidth="24"
                  fill="none"
                  strokeDasharray="48 32"
                />
              )}
            </g>
          </svg>
          <figcaption>Frame drawn to scale. Arm arcs are illustrative.</figcaption>
        </figure>
      </div>
    </Section>
  )
}

export function Fit() {
  const [height, setHeight] = useState(69)
  const [weight, weightField] = useMeasurement('Weight in pounds', 165, 700)
  const outside = height < 59 || height > 79
  return (
    <Section id="fit">
      <div className="rs-columns">
        <Image
          className="rs-portrait"
          src={images[109]}
          alt="RS3 stroke extension"
          aspectRatio="4/5"
          radius="md"
          fit="contain"
          previewable
        />
        <div className="rs-stack">
          <Heading label="03 / Personal fit">Will it fit me?</Heading>
          <div className="rs-row rs-spread">
            Height{' '}
            <strong>
              {Math.floor(height / 12)}′ {height % 12}″
            </strong>
          </div>
          <Slider ariaLabel="Height in inches" min={54} max={84} value={height} onChange={setHeight} />
          <div className="rs-row rs-spread">
            Weight (lb)
            {weightField}
          </div>
          <div className="rs-result">
            <strong aria-live="polite" className={outside || weight > capacityLb ? 'rs-warning' : 'rs-ok'}>
              {!outside && weight <= capacityLb
                ? 'Within the published range.'
                : (outside ? 'Outside the recommended height range. ' : '') +
                  (weight > capacityLb ? 'Over the weight limit.' : '')}
            </strong>
            <p className="rs-copy">4′11″–6′7″ · Up to {capacityLb} lb</p>
            <p className="rs-copy">Leg length and reach can affect comfort.</p>
          </div>
        </div>
      </div>
    </Section>
  )
}

export function Resistance() {
  const [kind, setKind] = useState(0)
  const [level, setLevel] = useState(8)
  const [tempo, setTempo] = useState(24)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const audio = useRef<HTMLAudioElement | null>(null)
  function stop() {
    audio.current?.pause()
    audio.current = null
    setPlaying(false)
  }
  useEffect(() => () => audio.current?.pause(), [])
  function toggle() {
    if (playing) return stop()
    const sample = new Audio(sounds[kind])
    audio.current = sample
    sample.playbackRate = tempo / 24
    sample.onended = () => {
      if (audio.current === sample) stop()
    }
    setPlaying(true)
    setFailed(false)
    sample.play().catch(() => {
      if (audio.current === sample) {
        stop()
        setFailed(true)
      }
    })
  }
  return (
    <Section id="res" tone="rs-soft">
      <div className="rs-columns">
        <div className="rs-stack">
          <Heading label="04 / Resistance studio">Set your rhythm.</Heading>
          <Choice
            name="Resistance type"
            labels={['Magnetic', 'Air', 'Water']}
            value={kind}
            onChange={(i) => {
              stop()
              setKind(i)
              setFailed(false)
            }}
          />
          <p className="rs-copy rs-explain" aria-live="polite">
            {
              [
                'RS3 uses magnetic resistance. Choose one of 16 manual levels.',
                'Compare an air rower. A faster pull increases fan drag.',
                'Compare a water rower. A faster pull increases water resistance.',
              ][kind]
            }
          </p>
          <Button onClick={toggle} icon={playing ? <Pause /> : <Volume2 />}>
            {playing ? 'Stop' : 'Play sound preview'}
          </Button>
          {failed && (
            <p className="rs-warning" role="alert">
              Unable to play this sample.
            </p>
          )}
          <p className="rs-note">AI sound illustrations only. No measured volume comparison.</p>
        </div>
        <Card>
          <div className="rs-meter">
            <h3 className="rs-sub">
              {kind === 0 ? 'Level ' + level + ' / 16' : 'Stroke rate · ' + tempo + ' SPM'}
            </h3>
            <div className="rs-bars" aria-hidden>
              {Array.from({ length: 16 }, (_, i) => (
                <span key={i} style={{ height: 20 + 6 * i }} data-on={i < (kind === 0 ? level : tempo - 18)} />
              ))}
            </div>
            {kind === 0 && (
              <Slider ariaLabel="Resistance setting" min={1} max={16} value={level} onChange={setLevel} />
            )}
            <div className="rs-row rs-spread">
              Tempo<strong>{tempo} SPM</strong>
            </div>
            <Slider
              ariaLabel="Stroke rate"
              min={18}
              max={34}
              value={tempo}
              onChange={(v) => {
                setTempo(v)
                if (audio.current) audio.current.playbackRate = v / 24
              }}
            />
          </div>
        </Card>
      </div>
    </Section>
  )
}

export function Display() {
  const [display, setDisplay] = useState(0)
  const [intent, setIntent] = useState('0')
  const [metric, setMetric] = useState(0)
  return (
    <Section id="display" tone="rs-soft">
      <div className="rs-columns">
        <div className="rs-stack">
          <Heading label="05 / Connectivity">What’s on screen?</Heading>
          <Choice name="Display" labels={['LCD', 'Tablet', 'App']} value={display} onChange={setDisplay} />
          <p className="rs-copy" aria-live="polite">
            {
              [
                'Cycle through sample training metrics.',
                'Rest your own tablet above the LCD.',
                'Connect to MERACH or Kinomap via Bluetooth.',
              ][display]
            }
          </p>
          <Select
            label="What would you like to do?"
            size="lg"
            value={intent}
            onChange={(v) => setIntent(String(v))}
            options={['Track strokes without a phone', 'Connect a workout app', 'Watch shows on the LCD'].map(
              (label, i) => ({ label, value: String(i) }),
            )}
          />
          <p className="rs-copy rs-explain" aria-live="polite">
            {
              [
                'Yes. The LCD displays stroke count and rate.',
                'Bluetooth is supported. Check the app’s OS requirements.',
                'Use your own device for streaming. RS3 has a training monitor.',
              ][Number(intent)]
            }
          </p>
        </div>
        <div className="rs-device">
          {display !== 0 ? (
            <Image
              src={images[display === 1 ? 152 : 113]}
              alt={display === 1 ? 'Tablet above the LCD' : 'MERACH app'}
              fit="contain"
              radius="md"
              height="100%"
              previewable
            />
          ) : (
            <div className="rs-monitor">
              <div className="rs-label">Sample session / RS3</div>
              <div className="rs-readout" aria-live="polite">
                {['08:42', '2:25 /500m', '65 kcal'][metric]}
              </div>
              <div className="rs-row rs-stats">
                <span>24 SPM</span>
                <span>1.8 KM</span>
                <span>120 W</span>
              </div>
              <Button variant="white" iconRight={<ArrowRight />} onClick={() => setMetric((metric + 1) % 3)}>
                Cycle metric
              </Button>
            </div>
          )}
        </div>
      </div>
    </Section>
  )
}
