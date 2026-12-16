import { createContext } from 'react'
import { Howl } from 'howler'
import { gsap } from 'gsap'
import type { Event } from '../data/timeline'
import type { Video } from '../data/videos'

type Track = { song: Howl; level: number; id?: number; cue: Event['audioCue'] }

// This controller lives above the keyed frames. It alone owns the soundtrack,
// its saved playhead, the commentary gain and delayed returns to the music.
class Mixer {
  private enabled = false
  private volume = 0.48
  private cue: Event['audioCue'] = 'silence'
  private track?: Track
  private retiring = new Set<Track>()
  private video?: HTMLVideoElement
  private recovery?: number
  private ducked = false
  private fadingOut = false

  private fade(track: Track, to: number, duration: number, done?: () => void) {
    gsap.killTweensOf(track)
    gsap.to(track, {
      level: to,
      duration,
      ease: 'sine.inOut',
      onUpdate: () => {
        track.song.volume(track.level)
      },
      onComplete: done,
    })
  }
  private release(track: Track) {
    gsap.killTweensOf(track)
    this.retiring.delete(track)
    track.song.unload()
  }
  private music(duration: number) {
    if (!this.enabled || this.ducked || document.hidden || this.cue === 'silence') return
    const cue = this.cue
    if (!this.track) {
      const song = new Howl({ src: ['/audio/' + cue + '.mp3'], loop: true, volume: 0, preload: true })
      this.track = { cue, song, level: 0 }
    }
    const track = this.track
    if (track.id === undefined || !track.song.playing(track.id)) {
      track.id = track.song.play(track.id)
    }
    this.fade(track, this.volume, duration)
  }
  setCue(cue: Event['audioCue']) {
    if (this.cue === cue) return
    this.cue = cue
    const old = this.track
    if (old) {
      this.track = undefined
      this.retiring.add(old)
      if (old.level < 0.001) this.release(old)
      else this.fade(old, 0, 0.9, () => this.release(old))
    }
    this.music(1.1)
  }
  private quietMusic(duration: number) {
    const track = this.track
    if (!track) return
    this.fade(track, 0, duration, () => track.song.pause(track.id))
  }
  private commentary(el: HTMLVideoElement, duration: number) {
    gsap.killTweensOf(el, 'volume')
    if (!this.enabled || !this.volume || this.fadingOut || document.hidden) {
      el.muted = true
      el.volume = 0
      return
    }
    el.muted = false
    gsap.to(el, { volume: this.volume, duration, ease: 'sine.inOut' })
  }
  sound(enabled: boolean, volume: number) {
    this.enabled = enabled
    this.volume = volume
    if (this.video) this.commentary(this.video, 0.32)
    if (!enabled) {
      this.quietMusic(0.23)
      this.retiring.forEach((t) => this.release(t))
    } else if (!this.ducked) this.music(0.85)
  }
  gain(value: number) {
    this.volume = value
    if (this.video) this.commentary(this.video, 0.1)
    if (!this.ducked && this.enabled && this.track) this.fade(this.track, value, 0.1)
  }
  // A following clip can take over a paused soundtrack while its first frame loads.
  reserve() {
    if (this.ducked) window.clearTimeout(this.recovery)
  }
  start(el: HTMLVideoElement) {
    this.reserve()
    this.video = el
    this.ducked = true
    this.fadingOut = false
    this.quietMusic(1.45)
    this.commentary(el, 1.35)
  }
  nearEnd(el: HTMLVideoElement) {
    if (el !== this.video || this.fadingOut) return
    const remaining = el.duration - el.currentTime
    if (remaining > 0 && remaining < 0.85 && el.duration > 1.5) {
      this.fadingOut = true
      gsap.killTweensOf(el, 'volume')
      gsap.to(el, { volume: 0, duration: remaining, ease: 'sine.in' })
    }
  }
  finish(el: HTMLVideoElement, delay: number, natural = false) {
    if (this.video && this.video !== el) return
    gsap.killTweensOf(el, 'volume')
    el.muted = true
    this.video = undefined
    if (!this.ducked) return
    window.clearTimeout(this.recovery)
    this.recovery = window.setTimeout(() => {
      this.ducked = false
      this.music(natural ? 2.45 : 0.8)
    }, delay)
  }
  visibility() {
    if (document.hidden) {
      const track = this.track
      if (track) {
        gsap.killTweensOf(track)
        track.song.pause(track.id)
        track.level = 0
        track.song.volume(0)
      }
      this.retiring.forEach((t) => this.release(t))
    } else this.music(0.72)
  }
  dispose() {
    window.clearTimeout(this.recovery)
    if (this.track) this.release(this.track)
    this.retiring.forEach((t) => this.release(t))
    this.track = undefined
    this.cue = 'silence'
    this.ducked = false
  }
}

export class PreviewSession {
  readonly audio = new Mixer()
  readonly completed = new Set<string>()
  readonly failed = new Set<string>()
  private files: Set<string>
  constructor(files: string[]) {
    this.files = new Set(files)
  }
  sources(clip: Video, portrait: boolean) {
    const paths: string[] = []
    for (const suffix of portrait ? ['-portrait', ''] : ['']) {
      for (const name of [clip.file, clip.legacy]) {
        if (!name) continue
        for (const ext of ['mp4', 'webm']) {
          const file = name + suffix + '.' + ext
          if (this.files.has(file) && !this.failed.has(file)) paths.push(file)
        }
      }
    }
    return paths
  }
}
export const PreviewContext = createContext<{ session: PreviewSession; browsing: boolean }>({
  session: new PreviewSession([]),
  browsing: false,
})
