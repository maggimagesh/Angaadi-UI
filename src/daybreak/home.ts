/* Runs the home page's scroll story outside React, one frame at a time. */
import introTall from './media/intro-tall.mp4'
import introWide from './media/intro-wide.mp4'
import type { Stage } from './stage'

/** Where each product is at its best, in screens of scroll. */
export const STOPS = [0, 2.8, 6.5, 9.4, 12.5, 14.4]
const LAST = 16

let introSeen = false // once per visit, not once per return to the home page

const clamp = (v: number) => Math.max(0, Math.min(1, v))
const isDark = () => document.documentElement.dataset.scheme === 'dark'

export type Story = { jump: (screens: number) => void; replay: () => void; stop: () => void }

export function startStory(track: HTMLElement, still: boolean): Story {
  const page = document.documentElement
  const $ = <T extends Element>(s: string) => track.querySelector<T>(s)!
  const $$ = <T extends Element>(s: string, root: Element = track) => [...root.querySelectorAll<T>(s)]
  const stageEl = $<HTMLElement>('.db-stage')
  const film = $<HTMLVideoElement>('video')
  const canvas = $<HTMLCanvasElement>('canvas')
  const rail = $$<HTMLButtonElement>('.db-rail button')
  const tags = $$<HTMLElement>('.db-tag3d')
  const chapters = $$<HTMLElement>('.db-chap').map((el) => ({
    el,
    from: Number(el.dataset.from),
    to: Number(el.dataset.to),
    facts: $$<HTMLElement>('.db-facts div', el),
  }))

  let stage: Stage | undefined
  let dead = false
  let raf = 0
  let at = 0
  let drawn = -1
  let dirty = true
  let tone: boolean | undefined
  const born = performance.now()

  const setNight = (night: boolean) => {
    if (tone === night) return
    tone = night
    document.documentElement.toggleAttribute('data-night', night)
  }
  const endFilm = () => {
    film.classList.add('db-off')
    film.pause()
  }
  const playFilm = () => {
    film.src = window.innerHeight > window.innerWidth ? introTall : introWide
    film.classList.remove('db-off')
    film.play().catch(endFilm)
  }
  film.addEventListener('ended', endFilm)
  film.addEventListener('error', endFilm)
  if (!introSeen && !still && page.scrollTop < 20) playFilm()
  else endFilm()
  introSeen = true

  function words(s: number, night: number) {
    for (const { el, from, to, facts } of chapters) {
      const o = Math.min(clamp((s - from) / 0.28), clamp((to - s) / 0.28))
      el.classList.toggle('db-on', o > 0.02)
      el.style.opacity = String(o)
      if (!still) el.style.transform = `translateY(${(s < from + 0.28 ? 1 - o : o - 1) * 60}px)`
      facts.forEach((f, i) => f.classList.toggle('db-see', still || s > from + 0.55 + i * 0.5))
    }
    const day = isDark() ? [26, 26, 30] : [244, 244, 245]
    stageEl.style.background = `rgb(${[11, 11, 13].map((c, i) => Math.round(c + (day[i] - c) * (1 - night))).join()})`
    const lit = !isDark() && night < 0.56
    track.classList.toggle('db-lit', lit)
    track.classList.toggle('db-past', s > 0.5)
    setNight(page.scrollTop < track.offsetHeight - 80 ? !lit : false)
    const now = STOPS.reduce((best, stop, i) => (s >= stop - 1.2 ? i : best), 0)
    rail.forEach((b, i) =>
      i === now ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'),
    )
  }

  function frame(time: number) {
    if (dead) return
    raf = requestAnimationFrame(frame)
    const screen = window.innerHeight
    const y = page.scrollTop
    const goal = Math.max(0, Math.min(LAST, y / screen))
    at = still ? goal : at + (goal - at) * 0.16
    if (Math.abs(goal - at) < 0.0006) at = goal
    if (y > track.offsetHeight) {
      setNight(false)
      return
    }
    if (at > 0.03 && !film.classList.contains('db-off')) endFilm()

    const q = clamp((at - 11) / 1.3)
    const moving = at !== drawn
    if (moving || dirty || (tone && y > track.offsetHeight - 80)) words(at, 1 - q * q * (3 - 2 * q))
    const filming = !film.classList.contains('db-off') && !film.paused && at === 0 && film.currentTime < 4.8
    if (!stage || filming) return
    // Between chapters' idle motion there is nothing to redraw.
    if (!moving && !dirty && (still || at < 1 || at > 15)) return
    const w = stageEl.clientWidth
    const h = stageEl.clientHeight
    if (stage.w !== w || stage.h !== h) stage.size(w, h)
    const shown = still ? STOPS.reduce((a, b) => (Math.abs(b - at) < Math.abs(a - at) ? b : a)) : at
    stage.render(shown, still ? 0 : (time - born) / 1000, 1, isDark())
    drawn = at
    dirty = false

    const show = Math.min(clamp((at - 5.95) / 0.3), clamp((7.02 - at) / 0.2))
    tags.forEach((t, i) => {
      t.style.opacity = String(show)
      if (show <= 0 || !stage) return
      const [x, ty] = stage.project(t.dataset.part!, 0, 0.8)
      const up = [42, 86, 130, 86, 42][i]
      t.style.setProperty('--len', `${up - 36}px`)
      t.style.transform = `translate(${x}px,${ty - up}px) translateX(-50%)`
    })
  }
  words(0, 1)
  raf = requestAnimationFrame(frame)

  const redraw = () => (dirty = true)
  window.addEventListener('resize', redraw)
  const scheme = new MutationObserver(redraw)
  scheme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-scheme'] })

  import('./stage')
    .then(async ({ Stage }) => {
      // The phone's lock screen is drawn with this font.
      await document.fonts.load('600 40px "Mona Sans Daybreak"').catch(() => undefined)
      if (dead) return
      stage = new Stage(canvas)
      dirty = true
      canvas.dataset.ready = 'true'
    })
    .catch(() => {
      if (dead) return
      // No WebGL: the chapters keep their words and show still renders.
      track.classList.add('db-nogl')
      endFilm()
      canvas.hidden = true
      stageEl.style.backgroundImage = ''
    })

  const jump = (screens: number) =>
    page.scrollTo({ top: screens * window.innerHeight, behavior: still ? 'auto' : 'smooth' })

  return {
    jump,
    replay: () => {
      page.scrollTo({ top: 0, behavior: 'instant' })
      at = 0
      playFilm()
    },
    stop: () => {
      dead = true
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', redraw)
      scheme.disconnect()
      stage?.dispose()
      document.documentElement.removeAttribute('data-night')
    },
  }
}
