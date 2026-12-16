import { useContext, useEffect, useRef, useState, type CSSProperties } from 'react'
import { gsap } from 'gsap'
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react'
import type { Video } from '../data/videos'
import { PreviewContext, type PreviewSession } from './PreviewSession'

type State =
  | 'idle'
  | 'preparing'
  | 'playing'
  | 'paused'
  | 'returning'
  | 'completed'
  | 'manual'
  | 'error'
  | 'skipped'
type Commands = {
  toggle: () => void
  skip: () => void
  suspend: (menu: boolean, reduced: boolean) => void
  dispose: () => void
}

// One lifetime per keyed frame. Only a settled, current frame gets a src.
function connect(
  el: HTMLVideoElement,
  clip: Video,
  session: PreviewSession,
  render: (state: State) => void,
): Commands {
  const frame = el.closest('article')!
  const line = frame.querySelector<HTMLElement>('.preview-line')!
  const { audio } = session
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let wasReduced = motion.matches
  let phase: State = 'idle'
  let disposed = false,
    menu = false,
    manualPause = false,
    shown = false,
    ended = false,
    mutedRetry = false
  let settle = 0,
    timeout = 0,
    hold = 0,
    request = 0,
    attempt = 0
  let source = ''
  let transition: gsap.core.Tween | undefined
  const change = (value: State) => {
    phase = value
    if (!disposed) render(value)
  }
  const visible = () => !disposed && !menu && !document.hidden
  const files = () => session.sources(clip, matchMedia('(orientation:portrait)').matches)
  const clear = () => {
    clearTimeout(settle)
    clearTimeout(timeout)
    clearTimeout(hold)
    cancelAnimationFrame(request)
    transition?.kill()
    attempt++
  }
  function release() {
    if (!el.hasAttribute('src')) return
    el.pause()
    el.removeAttribute('src')
    el.load()
    source = ''
  }
  function blend(to: number, done?: () => void) {
    transition?.kill()
    transition = gsap.to(frame, {
      '--preview': to,
      duration: motion.matches ? 0 : to ? 0.68 : 0.96,
      ease: 'sine.inOut',
      onComplete: done,
    })
  }
  function photo(next: State) {
    clear()
    change('returning')
    const finish = () => {
      shown = false
      release()
      frame.style.removeProperty('--preview')
      change(next)
    }
    if (shown) blend(0, finish)
    else finish()
  }
  function progress() {
    if (phase !== 'playing' || disposed) return
    if (Number.isFinite(el.duration) && el.duration > 0) {
      line.style.transform = 'scaleX(' + Math.min(1, el.currentTime / el.duration) + ')'
      audio.nearEnd(el)
    }
    request = requestAnimationFrame(progress)
  }
  function reveal() {
    if (disposed || !visible() || el.paused || phase !== 'preparing') return
    if (el.readyState < 2 || !el.videoWidth) {
      request = requestAnimationFrame(reveal)
      return
    }
    clearTimeout(timeout)
    change('playing')
    if (!shown) {
      shown = true
      audio.start(el)
      blend(1)
    }
    progress()
  }
  function playing() {
    if (!visible()) {
      el.pause()
      return
    }
    if (phase !== 'preparing') return
    cancelAnimationFrame(request)
    request = requestAnimationFrame(reveal)
  }
  function play() {
    if (disposed || !source) return
    change('preparing')
    const token = ++attempt
    clearTimeout(timeout)
    timeout = window.setTimeout(failure, 14000)
    el.play().catch((err) => {
      if (disposed || token !== attempt || phase !== 'preparing') return
      if (err.name === 'NotAllowedError') {
        if (!el.muted) {
          el.muted = true
          play()
          return
        }
        audio.finish(el, 0)
        photo('manual')
      } else if (err.name !== 'AbortError') failure()
    })
  }
  function start() {
    clear()
    if (!visible()) return
    const next = files()[0]
    if (!next) {
      audio.finish(el, 0)
      change('error')
      return
    }
    audio.reserve()
    ended = false
    mutedRetry = false
    manualPause = false
    source = next
    el.classList.toggle('vertical', source.includes('-portrait.'))
    el.muted = true
    el.volume = 0
    el.src =
      (location.protocol === 'file:' ? './public/videos/' : '/videos/') + encodeURIComponent(source)
    line.style.transform = 'scaleX(0)'
    play()
  }
  function failure() {
    if (disposed || !source || phase === 'returning') return
    session.failed.add(source)
    if (!shown && files().length && visible()) {
      release()
      start()
      return
    }
    el.pause()
    audio.finish(el, 0)
    photo('error')
  }
  function pause(user: boolean) {
    if (phase !== 'playing' && phase !== 'preparing') return
    manualPause = user
    attempt++
    clearTimeout(timeout)
    cancelAnimationFrame(request)
    change('paused')
    el.pause()
  }
  function paused() {
    // Some browsers pause an already playing movie if its first unmute
    // lacked a gesture. Continue silently, keeping the global switch usable.
    if (!el.paused || el.ended || disposed || !visible() || phase !== 'playing') return
    if (!el.muted && !mutedRetry) {
      mutedRetry = true
      el.muted = true
      play()
    } else pause(true)
  }
  function complete() {
    if (disposed || ended || !shown || !el.ended) return
    clear()
    ended = true
    session.completed.add(clip.file)
    change('returning')
    audio.finish(el, clip.returnDelay ?? 0, true)
    hold = window.setTimeout(() => photo('completed'), motion.matches ? 0 : 440)
  }
  function skip() {
    if (!['playing', 'paused', 'preparing'].includes(phase)) return
    el.pause()
    audio.finish(el, 0)
    photo(session.completed.has(clip.file) ? 'completed' : 'skipped')
  }
  function toggle() {
    if (phase === 'playing') pause(true)
    else if (phase === 'paused' && visible()) {
      manualPause = false
      play()
    } else if (phase === 'manual' || phase === 'completed') start()
  }
  function settleHere() {
    clearTimeout(settle)
    if (!visible() || phase !== 'idle') return
    if (!files().length) {
      change('error')
      return
    }
    if (session.completed.has(clip.file)) {
      change('completed')
      return
    }
    if (motion.matches) {
      change('manual')
      return
    }
    settle = window.setTimeout(start, 280)
  }
  function visibility() {
    if (!visible()) {
      clearTimeout(settle)
      if (phase === 'playing' || phase === 'preparing') pause(false)
    } else if (phase === 'paused' && !manualPause) play()
    else settleHere()
  }
  function stalled() {
    if (phase === 'playing') {
      clearTimeout(timeout)
      timeout = window.setTimeout(failure, 12000)
    }
  }
  function canPlay() {
    if (phase === 'playing') clearTimeout(timeout)
  }
  const keys = (event: KeyboardEvent) => {
    if (
      !visible() ||
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.target instanceof HTMLInputElement
    )
      return
    if (phase !== 'playing' && phase !== 'paused') return
    if (event.key.toLowerCase() === 'k') toggle()
    else if (event.key === 'Escape') skip()
    else return
    event.preventDefault()
  }
  el.addEventListener('playing', playing)
  el.addEventListener('canplay', canPlay)
  el.addEventListener('waiting', stalled)
  el.addEventListener('pause', paused)
  el.addEventListener('ended', complete)
  el.addEventListener('error', failure)
  document.addEventListener('visibilitychange', visibility)
  window.addEventListener('keydown', keys)
  return {
    toggle,
    skip,
    suspend(open, reduced) {
      menu = open
      const changed = wasReduced !== reduced
      wasReduced = reduced
      if (changed && !reduced && phase === 'manual') change('idle')
      if (changed && reduced && (phase === 'playing' || phase === 'preparing') && !manualPause) {
        el.pause()
        audio.finish(el, 0)
        photo('manual')
        return
      }
      visibility()
    },
    dispose() {
      disposed = true
      clear()
      el.removeEventListener('playing', playing)
      el.removeEventListener('canplay', canPlay)
      el.removeEventListener('waiting', stalled)
      el.removeEventListener('pause', paused)
      el.removeEventListener('ended', complete)
      el.removeEventListener('error', failure)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('keydown', keys)
      if (source && !ended) audio.finish(el, 430)
      release()
    },
  }
}

export function usePreview(clip: Video | undefined, reduced: boolean) {
  const { session, browsing } = useContext(PreviewContext)
  const [state, render] = useState<State>('idle')
  const video = useRef<HTMLVideoElement>(null)
  const commands = useRef<Commands | null>(null)
  const available = clip && session.sources(clip, true).length > 0
  useEffect(() => {
    if (!video.current || !clip) return
    const run = connect(video.current, clip, session, render)
    commands.current = run
    return () => {
      run.dispose()
      commands.current = null
    }
  }, [session, clip])
  useEffect(() => commands.current?.suspend(browsing, reduced), [browsing, reduced])
  const reset = () => session.completed.clear()
  if (!clip || !available) return { reset, background: null, controls: null }
  const active = state === 'playing' || state === 'paused'
  const again = state === 'completed'
  const play = () => commands.current?.toggle()
  const vars = {
    '--aim': clip.position,
    '--vertical-aim': clip.portraitPosition ?? clip.position,
  } as CSSProperties
  return {
    reset,
    background: (
      <>
        <div
          className="preview-layer"
          data-playing={state === 'playing' || undefined}
          aria-hidden="true"
          style={vars}
        >
          <video
            playsInline
            preload="metadata"
            controls={false}
            loop={false}
            disablePictureInPicture
            ref={video}
          />
        </div>
        <div className="preview-line" aria-hidden="true" hidden={!active} />
      </>
    ),
    controls:
      active || again || state === 'manual' ? (
        <div className="preview-actions">
          {active ? (
            <>
              <button
                aria-label={state === 'playing' ? 'Pause footage' : 'Resume footage'}
                aria-keyshortcuts="K"
                onClick={play}
              >
                {state === 'playing' ? <Pause /> : <Play />}
              </button>
              <button
                aria-label="Skip to photograph"
                aria-keyshortcuts="Escape"
                onClick={() => commands.current?.skip()}
              >
                <SkipForward />
              </button>
            </>
          ) : (
            <button className="label" onClick={play}>
              {again ? <RotateCcw /> : <Play />}
              {again ? 'Watch again' : 'Play footage'}
            </button>
          )}
        </div>
      ) : null,
  }
}
