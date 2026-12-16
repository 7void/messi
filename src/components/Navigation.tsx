import { useEffect, useRef, useState, type PointerEvent, type CSSProperties } from 'react'
import { ChevronUp, X } from 'lucide-react'
import { timeline, pad } from '../data/timeline'
import { chapters } from '../data/chapters'
import { siteName } from '../data/site'
import archive from '../data/assets.json'

type Nav = { index: number; go: (index: number) => void }
const n = timeline.length
const limit = (i: number) => Math.max(1, Math.min(n, i))
const items = timeline.map((e, i) => i + 1)
const tabs = ['Chapters', 'Milestones', 'Credits'] as const
type Tab = (typeof tabs)[number]
export function Index({ index, go, initial, close }: Nav & { initial: Tab; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [tab, setTab] = useState<Tab>(initial)
  useEffect(() => {
    const modal = ref.current!
    const trigger = document.activeElement as HTMLElement
    modal.showModal()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
      modal.close()
      trigger?.focus({ preventScroll: true })
    }
  }, [])
  useEffect(() => {
    const active = ref.current?.querySelector('[aria-current=true]')
    active?.scrollIntoView({ block: 'center' })
  }, [tab])
  function select(i: number) {
    close()
    go(i)
  }
  return (
    <dialog
      ref={ref}
      aria-label={`Explore ${siteName}`}
      data-lenis-prevent
      onCancel={close}
      onKeyDown={(event) => {
        if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return
        const links = Array.from(ref.current!.querySelectorAll<HTMLElement>('section button,section a'))
        const cursor = links.indexOf(document.activeElement as HTMLElement)
        event.preventDefault()
        links[(cursor + (event.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length]?.focus()
      }}
    >
      <nav className="label flex items-center">
        {tabs.map((t) => (
          <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
        <button aria-label="Close menu" onClick={close} className="ml-auto grid place-items-center">
          <X strokeWidth={1.35} />
        </button>
      </nav>
      <section className={'directory ' + tab} key={tab}>
        {tab === 'Chapters' &&
          chapters.map(([title, range], i) => (
            <button
              key={title}
              aria-current={timeline[index - 1]?.chapter === i + 1}
              onClick={() => select(timeline.findIndex((e) => e.chapter === i + 1) + 1)}
            >
              <span className="label">{pad(i + 1)}</span>
              <strong>{title}</strong>
              <small className="label">{range}</small>
            </button>
          ))}
        {tab === 'Milestones' &&
          timeline.map((e, i) => (
            <button aria-current={i + 1 === index} key={e.id} onClick={() => select(i + 1)}>
              <span className="label">{pad(i + 1)}</span>
              <strong>
                {e.transitionType === 'score' ? e.subtitle + '   /   ' : ''}
                {e.headline}
              </strong>
              <small className="label">{e.displayDate}</small>
            </button>
          ))}
        {tab === 'Credits' && (
          <>
            <h2>Photographic archive</h2>
            <p>
              Photographs from Wikimedia Commons. Each image retains its original licence. WebP editions
              include crops and colour treatments. Some frames show a location or a portrait from the
              era. The links identify the original photograph.
            </p>
            {Object.entries(archive).map(([id, a]) => (
              <div className="credit" key={id}>
                <a href={a.source} target="_blank" rel="noreferrer">
                  {a.title}
                </a>
                <span>
                  {a.caption && (
                    <>
                      {a.caption}
                      <br />
                    </>
                  )}
                  {a.credit} ·{' '}
                  <a target="_blank" rel="noreferrer" href={a.terms}>
                    {a.license}
                  </a>
                </span>
              </div>
            ))}
            <h2>Research</h2>
            {timeline.map((e) => (
              <div key={e.id} className="credit">
                {e.headline}
                <span>
                  {e.historicalSources.map((s) => (
                    <a key={s} href={s} target="_blank" rel="noreferrer">
                      {new URL(s).hostname.replace('www.', '')} ↗{' '}
                    </a>
                  ))}
                </span>
              </div>
            ))}
          </>
        )}
      </section>
    </dialog>
  )
}

export function Dial({ index, go, expand }: Nav & { expand: () => void }) {
  const [hover, preview] = useState<number | null>(null)
  const drag = useRef(false)
  const lastWheel = useRef(0)
  const first = Math.max(1, Math.min(n - 14, index - 7))
  const shown = items.slice(first - 1, first + 14)
  const current = timeline[index - 1]
  function target(e: PointerEvent) {
    const r = e.currentTarget.getBoundingClientRect()
    const horizontal = r.width > r.height
    const at = horizontal ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height
    return horizontal
      ? limit(Math.round(at * (n - 1)) + 1)
      : Math.min(first + 14, Math.max(first, first + Math.floor(at * 15)))
  }
  const controls = {
    'data-dial': '',
    role: 'slider',
    tabIndex: 0,
    'aria-label': 'Milestone',
    'aria-valuemin': 1,
    'aria-valuemax': n,
    'aria-valuenow': index,
    'aria-valuetext': current.displayDate + ' ' + current.headline,
    onPointerDown: (e: PointerEvent) => {
      drag.current = true
      e.currentTarget.setPointerCapture(e.pointerId)
      preview(target(e))
    },
    onPointerMove: (e: PointerEvent) => {
      if (drag.current || (e.pointerType === 'mouse' && matchMedia('(hover: hover)').matches))
        preview(target(e))
    },
    onPointerLeave: () => {
      if (!drag.current) preview(null)
    },
    onPointerUp: (e: PointerEvent) => {
      if (drag.current) go(target(e))
      drag.current = false
      preview(null)
    },
    onPointerCancel: () => {
      drag.current = false
      preview(null)
    },
  }
  const peek = hover ? timeline[hover - 1] : null
  return (
    <>
      <div
        className="dial"
        {...controls}
        aria-orientation="vertical"
        data-lenis-prevent
        onWheel={(e) => {
          e.stopPropagation()
          const t = performance.now()
          if (t - lastWheel.current > 165) {
            go(limit(index + Math.sign(e.deltaY)))
            lastWheel.current = t
            preview(null)
          }
        }}
      >
        {shown.map((i) => {
          const active = i === index,
            distance = Math.abs(i - index),
            year = timeline[i - 1].year
          const major = i === first || year !== timeline[i - 2]?.year
          const label = active || (major && year !== current.year)
          return (
            <div
              key={i}
              className={
                'tick ' +
                (active ? 'active ' : '') +
                (major ? 'major ' : '') +
                (i === hover ? 'over' : '')
              }
              style={{ '--fade': Math.max(0.28, 1 - distance * 0.095) } as CSSProperties}
            >
              {label ? (
                <span>{year}</span>
              ) : (
                timeline[i - 1].transitionType === 'score' && <small>{timeline[i - 1].subtitle}</small>
              )}
              <i />
            </div>
          )
        })}
      </div>
      <div className="mobile-dial items-center gap-5">
        <button
          onTouchEnd={(e) => {
            e.preventDefault()
            preview(null)
            expand()
          }}
          onClick={expand}
          className="flex items-center gap-2"
        >
          {current.year} <ChevronUp size={14} />
        </button>
        <div className="track" {...controls} aria-orientation="horizontal">
          <i style={{ width: (100 * (index - 1)) / (n - 1) + '%' }} />
        </div>
        <button onClick={() => go(index + 1)} className="label">
          {pad(index)} / {n}
        </button>
      </div>
      {peek && (
        <aside className="peek">
          {peek.image && (
            <div
              style={{
                backgroundImage: 'url(' + peek.mobileImage + ')',
                backgroundPosition: peek.focalPoint,
              }}
            />
          )}
          <div>
            <small className="label">{peek.displayDate}</small>
            <p>
              {peek.transitionType === 'score' ? peek.subtitle + ' · ' : ''}
              {peek.headline}
            </p>
          </div>
        </aside>
      )}
    </>
  )
}
