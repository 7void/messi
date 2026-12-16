'use client'
import { useEffect, useState, type CSSProperties } from 'react'
import { PreviewContext, PreviewSession } from './PreviewSession'
import { ArrowDown, Maximize, Minimize } from 'lucide-react'
import { timeline, last, pad } from '../data/timeline'
import { siteName } from '../data/site'
import { useStory } from '../hooks/useStory'
import Frame from './Frame'
import Sound from './Sound'
import { Dial, Index } from './Navigation'

export default function Experience({ localFiles = [] }: { localFiles?: string[] }) {
  const [session] = useState(() => new PreviewSession(localFiles))
  const { index, go, reduced } = useStory()
  const [menu, open] = useState<'Chapters' | 'Milestones' | 'Credits' | null>(null)
  const [full, expand] = useState(false)
  const e = timeline[index - 1]
  const muted = ['quiet', 'winner', 'trophy'].includes(e?.transitionType)
  const after = index > timeline.length
  useEffect(() => {
    const onFull = () => expand(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFull)
    window.addEventListener('popstate', hide)
    function hide() {
      open(null)
    }
    return () => {
      document.removeEventListener('fullscreenchange', onFull)
      window.removeEventListener('popstate', hide)
    }
  }, [])
  useEffect(() => {
    const next = timeline.slice(index, index + 3).find((x) => x.image)
    if (!next?.image) return
    const img = new window.Image()
    img.decoding = 'async'
    img.fetchPriority = 'low'
    img.src = innerWidth * devicePixelRatio <= 960 && next.mobileImage ? next.mobileImage : next.image
  }, [index])
  function fullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen()
    else document.documentElement.requestFullscreen?.().catch(() => {})
  }
  return (
    <main
      style={
        { height: 100 + last * 64 + 'svh', '--accent': e?.accentColour ?? '#8cc8ee' } as CSSProperties
      }
    >
      <PreviewContext.Provider value={{ session, browsing: menu !== null }}>
        <div
          className={
            'stage fixed inset-0 overflow-hidden' + (muted ? ' hushed' : '') + (after ? ' closing' : '')
          }
          aria-label="The story of Lionel Messi"
        >
          <Frame key={index} index={index} reduced={reduced} go={go} />
          <div className="grain" aria-hidden />
          <header className="flex justify-between items-center" hidden={after}>
            <button className="mark" aria-label={`${siteName} home`} onClick={() => go(0)}>
              <svg viewBox="0 0 56 42" fill="currentColor" aria-hidden>
                <path d="M6 6 15 1H22L15 41H5L10.2 12 4.5 15Z" />
                <path
                  fillRule="evenodd"
                  d="M31 1H50L55 7 50 35 43 41H24L19 35 24 7ZM33.4 9 29.1 33H40.7L45 9Z"
                />
              </svg>
            </button>
            {e && (
              <button onClick={() => open('Chapters')} className="chapter label">
                <b>{pad(e.chapter)}</b> <span>/</span> {e.theme}
              </button>
            )}
            <div className="flex items-center tools">
              <Sound
                cue={index === last ? 'silence' : (e?.audioCue ?? (index === 0 ? 'home' : 'end'))}
              />
              <i />
              <button
                className="menu-button label flex items-center gap-4"
                onClick={() => open('Chapters')}
                aria-haspopup="dialog"
              >
                Chapters
                <span aria-hidden />
              </button>
            </div>
          </header>
          {e && (
            <>
              <Dial index={index} go={go} expand={() => open('Milestones')} />
              <button onClick={() => go(index + 1)} aria-label="Next milestone" className="next">
                <ArrowDown size={18} />
              </button>
              <div className="foot label">
                <button onClick={() => open('Milestones')}>
                  {pad(index)} <span>/ {timeline.length}</span>
                </button>
                {e.imageCredits?.caption && (
                  <button onClick={() => open('Credits')}>{e.imageCredits.caption}</button>
                )}
              </div>
            </>
          )}
          {!after && (
            <button
              className="fullscreen"
              onClick={fullscreen}
              aria-label={full ? 'Exit fullscreen' : 'Enter fullscreen'}
            >
              {full ? <Minimize /> : <Maximize />}
            </button>
          )}
          <span className="sr-only" aria-live="polite">
            {e ? e.displayDate + ' ' + e.headline : after ? 'Epilogue' : siteName}
          </span>
          {menu && <Index initial={menu} index={index} go={go} close={() => open(null)} />}
        </div>
      </PreviewContext.Provider>
    </main>
  )
}
