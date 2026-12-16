import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Image from 'next/image'
import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { dedication, signed } from '../data/dedication'
import { siteName } from '../data/site'
import { last, timeline, type Event } from '../data/timeline'
import archive from '../data/assets.json'
import { ArrowDown, RotateCcw } from 'lucide-react'
import { usePreview } from './usePreview'

gsap.registerPlugin(useGSAP, SplitText)
type Vars = CSSProperties & Record<string, string | number>

function Photograph({ photo, cover }: { photo?: typeof archive.more49; cover: boolean }) {
  const [failed, fail] = useState(false)
  const [pending, wait] = useState(cover)
  const ref = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (!pending) return
    const el = ref.current
    if (!el) return
    let alive = true
    Promise.allSettled([el.decode(), document.fonts.ready]).then(() => {
      if (alive) wait(false)
    })
    return () => {
      alive = false
    }
  }, [pending])
  if (!photo || failed) return null
  return (
    <>
      <div
        className="still"
        style={{ '--pos': photo.focalPoint, '--mpos': photo.mobileFocalPoint } as Vars}
      >
        <Image
          ref={ref}
          fill
          alt={photo.altText}
          src={photo.image}
          preload={cover}
          loading={cover ? undefined : 'eager'}
          sizes="100vw"
          loader={({ width }) => (width <= 960 ? photo.mobileImage : photo.image)}
          onError={() => {
            fail(true)
            wait(false)
          }}
        />
      </div>
      {pending && (
        <div className="loader fixed inset-0 grid place-content-center" role="status">
          <b>10</b>
          <span className="label">Rosario, Argentina</span>
          <i />
        </div>
      )}
    </>
  )
}
function Cover({ start }: { start: () => void }) {
  return (
    <>
      <div className="cover-copy">
        <div className="stars" aria-hidden>
          {[0, 1, 2].map((n) => (
            <svg key={n} viewBox="0 0 20 20">
              <path d="m10 0 2.48 6.95 7.4.18-5.89 4.5 2.13 7.1L10 14.5l-6.12 4.23 2.13-7.1-5.89-4.5 7.4-.18Z" />
            </svg>
          ))}
        </div>
        <h1>{siteName}</h1>
        <p className="kicker">The story of Lionel Messi</p>
        <p className="tagline">The boy who made the world believe.</p>
      </div>
      <div className="dates label flex items-center">
        <i aria-hidden />
        1987
        <span />
        2026
      </div>
      <button className="begin label flex items-center gap-4" onClick={start}>
        <span className="arrow">
          <ArrowDown size={18} strokeWidth={1.4} />
        </span>
        Scroll to begin
      </button>
    </>
  )
}
function Story({ e, children }: { e: Event; children: React.ReactNode }) {
  const kind = e.transitionType
  const score = kind === 'score'
  if (kind === 'quiet') return <h2 className="poem">{e.headline}</h2>
  const leading =
    kind === 'trophy'
      ? '18.12.2022'
      : kind === 'farewell'
        ? 'The international story'
        : kind === 'intro'
          ? 'Qatar   /   November 2022'
          : e.displayDate + '   /   ' + e.location
  return (
    <div className="copy">
      <div className="meta label">{leading}</div>
      {score && <div className="minute">{e.subtitle}</div>}
      <h2 className={e.headline.length > 20 ? 'long' : ''}>{e.headline}</h2>
      {score && (
        <div className="teams label">
          Argentina <span /> France
        </div>
      )}
      {e.description && <p className="prose">{e.description}</p>}
      {e.subtitle && !score && <div className="sub label">{e.subtitle}</div>}
      {e.statistics && (
        <>
          <dl className="stats flex gap-9">
            {e.statistics.map(([number, label]) => (
              <div key={label}>
                <dt>{number}</dt>
                <dd className="label">{label}</dd>
              </div>
            ))}
          </dl>
          <span className="label source">Senior internationals · AFA</span>
        </>
      )}
      {children}
    </div>
  )
}
export default function Frame({
  index,
  go,
  reduced,
}: {
  index: number
  go: (n: number) => void
  reduced: boolean
}) {
  const frame = useRef<HTMLElement>(null)
  const e = timeline[index - 1]
  const preview = usePreview(e?.video, reduced)
  const cover = index === 0
  const photo = cover ? archive.more49 : e?.imageCredits
  const kind = cover ? 'cover' : (e?.transitionType ?? 'after')
  const position = photo?.textPosition ?? 'center'
  useGSAP(
    () => {
      if (reduced || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      const root = frame.current!
      const title = root.querySelector('h1,h2:not(.poem)')
      let split: SplitText | undefined
      if (title) {
        split = SplitText.create(title as HTMLElement, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit(s) {
            return gsap.from(s.lines, {
              yPercent: 100,
              opacity: 0,
              delay: kind === 'trophy' ? 0.45 : kind === 'intro' ? 0.3 : 0,
              duration: cover ? 0.96 : 0.68,
              stagger: 0.055,
              ease: 'power4.out',
            })
          },
        })
      }
      const fade = (sel: string, delay: number, stagger: number) => {
        const els = root.querySelectorAll(sel)
        if (els.length) tl.from(els, { opacity: 0, y: 13, duration: 0.65, stagger }, delay)
      }
      fade('.stars,.meta,.minute', 0, 0.05)
      if (kind === 'score') tl.from('.teams span', { scaleX: 0, duration: 0.65 }, 0.15)
      fade('.prose,.sub,.kicker,.tagline,.stats,.teams', 0.18, 0.1)
      if (index === last) {
        tl.from(
          '.letter span',
          { opacity: 0, y: 13, duration: 0.78, stagger: 0.92, ease: 'power2.out' },
          0.3,
        )
        tl.fromTo('.again', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.72 }, '+=0.25')
      }
      fade('.poem', 0.12, 0)
      if (!cover)
        tl.fromTo(
          '.curtain',
          { scaleY: 1 },
          { scaleY: 0, duration: kind === 'trophy' ? 0.85 : 0.4, ease: 'power3.inOut' },
          0,
        )
      return () => {
        split?.revert()
        tl.kill()
      }
    },
    { scope: frame, dependencies: [reduced], revertOnUpdate: true },
  )
  return (
    <article
      ref={frame}
      className={'frame ' + kind + ' ' + position + (photo ? ' photo' : ' paper')}
      data-era={e?.chapter}
      data-slug={e?.slug}
      style={
        {
          '--ink': photo?.dominantColour ?? '#101112',
          '--year': JSON.stringify(String(e?.year ?? '')),
          '--film-contrast': e?.video?.contrast ?? 1,
        } as Vars
      }
    >
      <Photograph photo={photo} cover={cover} />
      {preview.background}
      <div className="shade" />
      {cover ? (
        <Cover start={() => go(1)} />
      ) : e ? (
        <Story e={e}>{preview.controls}</Story>
      ) : index === last ? (
        <>
          <div className="letter">
            {dedication.map((stanza, i) => (
              <p key={i}>
                {stanza.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </p>
            ))}
            <small>
              {signed.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </small>
          </div>
          <button
            onClick={() => {
              preview.reset()
              go(0)
            }}
            className="again label flex gap-3 items-center"
          >
            <RotateCcw size={14} />
            Experience again
          </button>
        </>
      ) : (
        <h2 className="poem">
          And somewhere in Rosario,
          <br />
          there will always be a little boy
          <br />
          with a football at his feet.
        </h2>
      )}
      <div className="curtain" />
    </article>
  )
}
