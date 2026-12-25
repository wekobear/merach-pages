// MR-R26 manual (open) and MERACH US (folded). Keep physical comparisons in mm.
export const frame = { length: 1540, width: 750, openHeight: 720, foldedHeight: 315 } as const
export const capacityLb = 350
export const mmPerFoot = 304.8
export const inches = (mm: number) => (mm / 25.4).toFixed(1)
export function dimensions(folded = false, unit: 'in' | 'mm' = 'in') {
  const size = [frame.length, frame.width, folded ? frame.foldedHeight : frame.openHeight]
  return (unit === 'in' ? size.map(inches) : size).join(' × ') + ' ' + unit
}

// Both the thumbnail and the DS full-screen preview can render this chart directly.
function chart(title: string, content: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800"
    font-family="Arial, sans-serif" fill="#fff" font-size="32">
    <rect width="800" height="800" fill="#101820"/>
    <text x="50" y="72" fill="#71daff" font-size="26" font-weight="bold" letter-spacing="3">NOVAROW RS3</text>
    <text x="750" y="72" text-anchor="end" font-size="26">MR-R26</text>
    <text x="48" y="150" font-weight="bold" font-size="60" letter-spacing="-2">${title}</text>
    ${content}
  </svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

const planWidth = 544
const planHeight = (planWidth * frame.width) / frame.length
export const floorPlan = chart(
  'Frame dimensions',
  `
  <g transform="translate(78 286)">
    <rect width="${planWidth}" height="${planHeight}" fill="#192d3c" stroke="#71daff" stroke-dasharray="8 6" stroke-width="2"/>
    <g fill="none" stroke="#71daff" stroke-width="3">
      <path d="M0 -16v-26m0 13h${planWidth}m0 -13v26"/>
      <path d="M560 0h26m-13 0v${planHeight}m-13 0h26"/>
    </g>
    <g text-anchor="middle">
      <text x="272" y="-52">${inches(frame.length)} in</text>
      <text transform="translate(622 ${planHeight / 2}) rotate(-90)">${inches(frame.width)} in</text>
    </g>
    <g transform="translate(0 ${planHeight / 2})" stroke-linecap="round">
      <path d="M32 -120v240M522 -98V98M30 0H522" stroke="#91a4b2" stroke-width="24"/>
      <rect x="10" y="-54" width="136" height="108" rx="40" fill="#eef5f9"/>
      <path d="M41 -24h70M41 0h70M41 24h70" stroke="#91a4b2" stroke-width="7"/>
      <rect x="315" y="-61" width="88" height="122" rx="20" fill="#eef5f9"/>
      <path d="M178 -40V-92M178 40V92" stroke="#91a4b2" stroke-width="34"/>
      <path d="M117 -58L238 -111H352M117 58L238 111H352" fill="none" stroke="#71daff" stroke-width="12"/>
    </g>
  </g>
  <text x="50" y="622" fill="#71daff" font-size="26" letter-spacing="2">OPEN  /  L × W × H</text>
  <text x="48" y="688" font-weight="bold" font-size="52">${dimensions()}</text>
  <text x="50" y="744" fill="#c6d6e0" font-size="36">${dimensions(false, 'mm')}</text>
`,
)

// A shared baseline and scale make the change in height visible without implying a smaller footprint.
const barScale = 210 / frame.openHeight
export const storageChart = chart(
  'Storage height',
  `
  <g text-anchor="middle">
    ${[frame.openHeight, frame.foldedHeight]
      .map(
        (height, i) => `
      <rect x="${60 + i * 360}" y="${452 - height * barScale}" width="320" height="${height * barScale}" rx="6" fill="${i ? '#71daff' : '#c6d6e0'}"/>
      <text x="${220 + i * 360}" y="424" fill="#101820" font-size="46" font-weight="bold">${inches(height)} in</text>
    `,
      )
      .join('')}
  </g>
  <path d="M50 452H750" stroke="#fff" stroke-width="3"/>
  ${['Open', 'Folded']
    .map(
      (label, i) => `
    <text x="50" y="${541 + i * 137}" fill="#71daff" font-weight="bold">${label}</text>
    <text x="204" y="${541 + i * 137}" font-size="40" font-weight="bold">${dimensions(!!i)}</text>
    <text x="206" y="${592 + i * 137}" fill="#c6d6e0">${dimensions(!!i, 'mm')}</text>
  `,
    )
    .join('')}
`,
)
