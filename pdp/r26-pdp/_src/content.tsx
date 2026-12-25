import { useState, type ReactNode } from 'react'
import { Card, Collapse, Descriptions, Image, Link, Price, Tabs, Tag } from '@/components/merach-ui'
import { capacityLb, dimensions, floorPlan, frame, inches, storageChart } from './dimensions'

const {
  images: photos,
  sounds,
  logo,
}: {
  images: Record<number, string>
  sounds: string[]
  logo: string
} = JSON.parse(document.getElementById('rs3-media')!.textContent!)
export { sounds, logo }
export const images: Record<number, string> = { ...photos, 115: floorPlan, 145: storageChart }
export const cents = 35999
export const originalCents = 52999
export const sections = [
  [
    'shop',
    '标准模块',
    '购买区 · 轮播 / 价格与促销 / 购物袋',
    'NovaRow RS3',
    'price buy magnetic rowing machine R26',
  ],
  ['hero', '原页内容', '原版产品主视觉', 'Overview', 'product features'],
  ['stroke', '创新组件', '01 双桨动作实验室', 'Movement', 'handles strokes bar'],
  ['detail', '标准模块', '结构细节 · 图片热点', 'Product details', 'seat foot straps device holder tablet'],
  ['room', '创新组件', '02 空间与收纳', 'Space', 'folded size room dimensions storage'],
  ['fit', '创新组件', '03 身体适配', 'Personal fit', 'height weight capacity'],
  ['res', '创新组件', '04 阻力与声音体验', 'Resistance', 'sound magnetic air water tempo'],
  ['original', '原页内容', '原版动作与收纳尺寸', 'Training and storage', 'folding exercises'],
  ['display', '创新组件', '05 屏幕体验与兼容性', 'Connectivity', 'screen tablet app bluetooth lcd kinomap'],
  ['setup', '标准模块', '安装与训练 · 图文卡', 'Assembly', 'setup first session'],
  ['compare', '创新组件', '06 选型与差价', 'Compare', 'R7 Aura budget video'],
  ['reviews', '标准模块', '评价摘要 · 分段切换', 'Reviews', 'owner feedback'],
  ['spec', '原页内容', 'MR-R26 规格参数', 'Specifications', 'size frame dimensions weight'],
  ['faq', '标准模块', 'FAQ · 折叠面板', 'Support', 'FAQ help'],
] as const
export type SectionID = (typeof sections)[number][0]

export function Marker({ kind }: { kind: string }) {
  return <Tag intent={kind === '创新组件' ? 'brand' : kind === '标准模块' ? 'success' : 'warning'}>{kind}</Tag>
}
export function Section({ id, tone = '', children }: { id: SectionID; tone?: string; children: ReactNode }) {
  const [, kind, note, label] = sections.find((row) => row[0] === id)!
  return (
    <section id={id} aria-label={label} tabIndex={-1} className={'rs-section ' + tone}>
      <div className="mv3-wrap">
        <div className="rs-mark" lang="zh-CN">
          <Marker kind={kind} />
          {note}
        </div>
        {children}
      </div>
    </section>
  )
}
export function Heading({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div className="rs-heading">
      {label && <div className="rs-label">{label}</div>}
      <h2 className="mv3-heading">{children}</h2>
    </div>
  )
}

export function Choice({
  name,
  labels,
  value,
  onChange,
  review = false,
}: {
  name: string
  labels: string[]
  value: number
  onChange: (n: number) => void
  review?: boolean
}) {
  return (
    <Tabs
      variant="segmented"
      segmentSize={review ? 'review' : 'scene'}
      ariaLabel={name}
      items={labels.map((label, i) => ({ label, key: String(i) }))}
      value={String(value)}
      onChange={(key) => onChange(Number(key))}
    />
  )
}

export function Setup() {
  return (
    <Section id="setup">
      <div className="rs-row rs-section-title">
        <Heading>Your first session.</Heading>
        <Link external standalone href="https://merachfit.com/pages/assembly-guides">
          Assembly guides · R26
        </Link>
      </div>
      <div className="rs-setup">
        {[
          { photo: 150, title: 'Unpack', copy: 'Check the left and right pedal labels before assembly.' },
          { photo: 153, title: 'Adjust your straps', copy: 'Secure each foot before you start.' },
          { photo: 149, title: 'Start rowing', copy: 'Try slow synchronized strokes at a comfortable level.' },
        ].map(({ photo, title, copy }, i) => (
          <Card key={title} padded={false}>
            <Image src={images[photo]} alt={title} radius="none" aspectRatio="4/3" previewable />
            <div className="rs-card-copy">
              <h3 className="rs-sub">
                <span className="rs-step">0{i + 1}</span>
                {title}
              </h3>
              <p className="rs-copy">{copy}</p>
            </div>
          </Card>
        ))}
      </div>
    </Section>
  )
}

export function Compare() {
  const [choice, choose] = useState(0)
  const auraCents = 49999
  const models = [
    { title: 'NovaRow RS3', photo: 108, price: cents, features: 'Independent handles · LCD + tablet holder' },
    { title: 'R7 Aura', photo: 200, price: auraCents, features: 'Straight bar · 21.5″ rotating HD screen' },
  ]
  return (
    <Section id="compare" tone="rs-soft">
      <div className="rs-row rs-section-title">
        <Heading label="06 / Model finder">Two handles or a bigger screen?</Heading>
        <Choice name="Preference" labels={['Strokes', 'Video', 'Budget']} value={choice} onChange={choose} />
      </div>
      <p className="rs-copy rs-recommend" aria-live="polite">
        {
          [
            'RS3 supports alternating and independent strokes.',
            'R7 Aura offers a rotating screen with a straight bar.',
            'RS3 costs $' + (auraCents - cents) / 100 + ' less at these sample prices.',
          ][choice]
        }
      </p>
      <div className="rs-models">
        {models.map(({ title, photo, price, features }, i) => (
          <Card padded={false} key={title} className={Number(choice === 1) === i ? 'rs-preferred' : ''}>
            <img className="rs-machine" src={images[photo]} alt={title} loading="lazy" />
            <div className="rs-card-copy">
              <h3 className="rs-sub">{title}</h3>
              <p className="rs-copy">{features}</p>
              <Price preset="sticky" symbol="$" price={price / 100} />
              {i === 0 ? (
                <Link standalone href="#shop">
                  Choose RS3
                </Link>
              ) : (
                <Link
                  standalone
                  external
                  href="https://merachfit.com/products/quiet-home-rowing-machine-with-rotating-screen"
                >
                  View R7 Aura
                </Link>
              )}
            </div>
          </Card>
        ))}
      </div>
      <p className="rs-note">Prices compare complete machines. The Aura screen is not an RS3 accessory.</p>
    </Section>
  )
}

export function Reviews() {
  const [topic, setTopic] = useState(0)
  return (
    <Section id="reviews">
      <div className="rs-row rs-section-title">
        <Heading>What owners noticed.</Heading>
        <Choice
          name="Review topic"
          labels={['Motion', 'Setup', 'Support']}
          value={topic}
          onChange={setTopic}
          review
        />
      </div>
      <div className="rs-columns rs-feedback">
        <Image
          src={images[[111, 115, 153][topic]]}
          alt={['RS3 training modes', `RS3 frame: ${dimensions()}`, 'Foot straps'][topic]}
          aspectRatio="1"
          fit="contain"
          radius="md"
          previewable
        />
        <div className="rs-stack">
          <div className="rs-label">Owner feedback / Paraphrased</div>
          <p aria-live="polite" className="rs-owner">
            {
              [
                'One owner preferred independent handles to a straight bar and found the resistance stronger than expected.',
                'One buyer found unpacking harder than assembly, which took about half an hour.',
                'One buyer received two right pedals and reported a replacement arrived in about two weeks.',
              ][topic]
            }
          </p>
          <Link standalone external href="https://merachfit.com/products/novarow-rs3-magnetic-rowing-machine">
            Read original reviews
          </Link>
        </div>
      </div>
    </Section>
  )
}

function frameSize(folded: boolean) {
  return (
    <>
      {dimensions(folded)}
      <br />
      {dimensions(folded, 'mm')}
    </>
  )
}
const specifications: [string, ReactNode][] = [
  ['Resistance', '16 manual levels · 36 kg peak'],
  ['Frame', 'Steel, ABS and aluminum · 1,160 mm rail · 26.5 kg'],
  ['Open', frameSize(false)],
  ['Folded', frameSize(true)],
  ['LCD', 'Time, pace, distance, calories, SPM, watts and strokes'],
  ['Connectivity', 'Bluetooth · MERACH and Kinomap'],
]
const questions = [
  ['Is RS3 the R26?', 'Yes. R26 is the model name in the assembly guide.'],
  ['Who fits the RS3?', `Recommended height 4′11″–6′7″. Maximum weight ${capacityLb} lb.`],
  ['What distance unit is used?', 'The display shows kilometers.'],
  ['How long does setup take?', 'MERACH estimates 20 minutes. Allow additional unpacking time.'],
  [
    'Does folding reduce floor area?',
    `Length and width stay the same when flat. Height drops to ${inches(frame.foldedHeight)} inches.`,
  ],
]
export function Support() {
  return (
    <>
      <Section id="spec" tone="rs-soft">
        <div className="rs-support">
          <Heading>RS3 specifications</Heading>
          <Descriptions
            className="rs-data"
            columns={1}
            bordered={false}
            items={specifications.map(([label, value]) => ({ key: label, label, value }))}
          />
        </div>
      </Section>
      <Section id="faq">
        <div className="rs-support">
          <Heading>Before you row</Heading>
          <Collapse items={questions.map(([title, content]) => ({ key: title, title, content }))} />
        </div>
      </Section>
    </>
  )
}
