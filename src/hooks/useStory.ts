import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { last, slugs } from '../data/timeline'

export function useStory() {
  const [index, setIndex] = useState(0)
  const current = useRef(0)
  const [reduced, setReduced] = useState(false)
  const jump = useRef<(n: number, record?: boolean) => void>(() => {})
  const go = useCallback((i: number) => jump.current(i, true), [])
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const old = history.scrollRestoration
    history.scrollRestoration = 'manual'
    let lenis: Lenis | undefined
    const tick = (time: number) => lenis?.raf(time * 1000)
    function configure() {
      setReduced(media.matches)
      lenis?.destroy()
      lenis = undefined
      if (!media.matches) {
        lenis = new Lenis({ autoRaf: false, lerp: 0.16, wheelMultiplier: 1.45, anchors: false })
        lenis.on('scroll', ScrollTrigger.update)
      }
    }
    configure()
    media.addEventListener('change', configure)
    gsap.ticker.add(tick)
    const clamp = (n: number) => Math.min(last, Math.max(0, n))
    const step = () => Math.max(1, (document.documentElement.scrollHeight - innerHeight) / last)
    const link = (n: number) => (n ? '#' + slugs[n] : location.href.split('#')[0])
    const show = (n: number) => {
      if (n === current.current) return
      current.current = n
      setIndex(n)
    }
    function move(n: number, record = false) {
      n = clamp(n)
      if (record && n !== current.current) history.pushState(null, '', link(n))
      show(n)
      const y = Math.round(n * step())
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true })
      else window.scrollTo(0, y)
      ScrollTrigger.update()
    }
    jump.current = move
    const restore = () => move(Math.max(0, slugs.indexOf(location.hash.slice(1))))
    restore()
    const tracker = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const n = clamp(Math.round(self.progress * last))
        if (n !== current.current) {
          show(n)
          history.replaceState(null, '', link(n))
        }
      },
    })
    // A short wheel gesture should cross a frame even on a tall monitor.
    let previous = 0
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || e.metaKey || e.defaultPrevented || document.querySelector('dialog[open]')) return
      if ((e.target as Element).closest('[data-dial]')) {
        e.preventDefault()
        return
      }
      if (Math.abs(e.deltaY) < 60 || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return
      const now = performance.now()
      if (e.deltaY % 1 !== 0) return
      e.preventDefault()
      e.stopPropagation()
      if (now - previous > 220) {
        move(current.current + Math.sign(e.deltaY), true)
        previous = now
      }
    }
    function key(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        document.querySelector('dialog[open]') ||
        e.target instanceof HTMLInputElement
      )
        return
      if ((e.key === ' ' || e.key === 'Enter') && (e.target as Element).closest('button,a')) return
      const n = current.current
      const actions: Record<string, number> = {
        ArrowDown: n + 1,
        ArrowRight: n + 1,
        ArrowUp: n - 1,
        ArrowLeft: n - 1,
        ' ': n + (e.shiftKey ? -1 : 1),
        PageDown: n + 1,
        PageUp: n - 1,
        Home: 0,
        End: last,
      }
      if (e.key in actions) {
        e.preventDefault()
        move(actions[e.key], true)
      }
    }
    let width = innerWidth
    function resized() {
      if (innerWidth === width && matchMedia('(pointer:coarse)').matches) return
      width = innerWidth
      lenis?.resize()
      move(current.current)
      tracker.refresh()
    }
    window.addEventListener('keydown', key)
    window.addEventListener('wheel', wheel, { passive: false, capture: true })
    window.addEventListener('hashchange', restore)
    window.addEventListener('popstate', restore)
    window.addEventListener('resize', resized)
    return () => {
      tracker.kill()
      lenis?.destroy()
      gsap.ticker.remove(tick)
      media.removeEventListener('change', configure)
      history.scrollRestoration = old
      window.removeEventListener('wheel', wheel, true)
      window.removeEventListener('keydown', key)
      window.removeEventListener('hashchange', restore)
      window.removeEventListener('popstate', restore)
      window.removeEventListener('resize', resized)
    }
  }, [])
  return { index, go, reduced }
}
