import { useEffect, useRef, useState, useContext } from 'react'
import { PreviewContext } from './PreviewSession'
import type { Event } from '../data/timeline'

export default function Sound({ cue }: { cue: Event['audioCue'] }) {
  const {
    session: { audio },
  } = useContext(PreviewContext)
  const [enabled, set] = useState(false)
  const [volume, adjust] = useState(0.48)
  const gain = useRef(0.48)
  useEffect(() => {
    const visibility = () => audio.visibility()
    document.addEventListener('visibilitychange', visibility)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      audio.dispose()
    }
  }, [audio])
  useEffect(() => {
    audio.setCue(cue)
  }, [audio, cue])
  function toggle() {
    try {
      const v = localStorage.getItem('diez-volume')
      if (v !== null && +v >= 0 && +v <= 1) {
        gain.current = +v
        adjust(+v)
      }
      localStorage.setItem('diez-sound', String(!enabled))
    } catch {}
    audio.sound(!enabled, gain.current)
    set(!enabled)
  }
  return (
    <div className="sound">
      <button
        aria-pressed={enabled}
        onClick={toggle}
        className="label flex items-center gap-3"
        aria-label={enabled ? 'Mute sound' : 'Enable sound'}
      >
        <span aria-hidden className="wave">
          {[6, 13, 19, 10, 16, 7, 12].map((x, i) => (
            <i key={i} style={{ height: x, animationDelay: -i * 0.19 + 's' }} />
          ))}
        </span>
        Sound {enabled ? 'on' : 'off'}
      </button>
      {enabled && (
        <input
          aria-label="Sound volume"
          type="range"
          min="0"
          max="1"
          step=".02"
          value={volume}
          onChange={(e) => {
            const v = +e.target.value
            adjust(v)
            gain.current = v
            audio.gain(v)
            try {
              localStorage.setItem('diez-volume', String(v))
            } catch {}
          }}
        />
      )}
    </div>
  )
}
