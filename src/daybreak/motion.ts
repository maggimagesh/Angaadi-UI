import { create } from 'zustand'

const KEY = 'angaadi.daybreak.motion'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** The "Scroll animation" switch. The system's reduced-motion setting always wins. */
export const useMotion = create<{ on: boolean; set: (on: boolean) => void }>((set) => ({
  on: (() => {
    try {
      return localStorage.getItem(KEY) !== 'off'
    } catch {
      return true
    }
  })(),
  set: (on) => {
    try {
      localStorage.setItem(KEY, on ? 'on' : 'off')
    } catch {
      /* private mode: the choice lasts until the tab closes */
    }
    set({ on })
  },
}))

export const useStill = () => !useMotion((s) => s.on) || reduced()
