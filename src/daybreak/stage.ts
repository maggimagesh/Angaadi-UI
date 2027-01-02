/* The scroll stage: one WebGL scene, one camera, six chapters.
   Every product owns a keyframe track; scroll position is the only clock. */
import * as THREE from 'three'
import * as K from './models'

const { smoothstep, lerp, degToRad: rad } = THREE.MathUtils
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* [at, x, y, z, rotX, rotY, rotZ, scale, action]  – wide screens, then phones */
const OFF = 9
type Track = number[][]
type Kind = 'tv' | 'tablet' | 'speaker' | 'laptop' | 'phone' | 'audio' | 'watch'
const TRACKS: Record<Kind, Track> = {
  tv: [
    [0, -1.35, 0, -1.7, 0, 12, 0, 0.9, 0],
    [0.9, -7.5, 0, -2, 0, 30, 0, 0.9, 0],
    [1, 0, -OFF, -1, 0, 0, 0, 1, 0],
    [13.1, 0, -OFF, -1, 0, -24, 0, 1, 0],
    [13.9, 1.75, 0.35, -1, 0, -26, 0, 1.16, 0],
    [14.7, 1.7, 0.35, -1, 0, -16, 0, 1.18, 0],
    [15.1, 0, 0.5, -1, 0, 0, 0, 1.05, 0],
    [16, 0, 0.5, -1, 0, 0, 0, 1.05, 1],
  ],
  tablet: [
    [0, -2.72, 0, -0.35, 0, 20, 0, 0.72, 0],
    [0.9, -6.5, 0, 0.4, 0, 50, 0, 0.72, 0],
    [1, 0, -OFF, 0, 0, 0, 0, 0.7, 0],
  ],
  speaker: [
    [0, 3.05, 0, -0.7, 0, 0, 0, 0.86, 0],
    [0.9, 7, 0, 0, 0, 90, 0, 0.86, 0],
    [1, 0, -OFF, 0, 0, 0, 0, 0.7, 0],
  ],
  laptop: [
    [0, 0.72, 0, 0.1, 0, -10, 0, 0.74, 0.97],
    [0.9, 1.5, 0.55, 0.6, 14, -38, 0, 0.9, 0],
    [1.3, 1.5, 0.65, 0.6, 16, -34, 0, 0.95, 0],
    [2.6, 1.5, 0.5, 0.7, 7, -22, 0, 0.98, 1],
    [3.2, 1.45, 0.45, 0.9, 5, 14, 0, 1, 1],
    [3.7, 1.45, 0.5, 0.9, 6, 20, 0, 1, 1],
    [4.3, 1.6, 5.2, 0.9, 20, 40, 0, 1, 0.5],
    [4.4, 0, OFF, 0, 0, 0, 0, 1, 0],
  ],
  phone: [
    [0, 2.32, 0, 0.75, 0, -14, 0, 0.62, 0],
    [0.9, 7, 0, 1.4, 0, -60, 0, 0.62, 0],
    [1, 0, -OFF, 0, 0, 0, 0, 1, 0],
    [4, 1.5, -3.4, 0, 0, 180, 0, 1.55, 0],
    [4.7, 1.5, 0.55, 0, 0, 205, 0, 1.55, 0],
    [5.3, 1.6, 0.55, 0, 0, 335, 0, 1.55, 0],
    [6.3, 1.55, 0.62, 0, 10, 308, 0, 1.36, 1],
    [6.9, 1.55, 0.62, 0, 10, 304, 0, 1.36, 1],
    [7.35, 1.55, 0.6, 0, 0, 380, 0, 1.5, 0],
    [7.8, 1.6, 5.4, 0, 0, 420, 0, 1.5, 0],
    [7.9, 0, OFF, 0, 0, 0, 0, 1, 0],
  ],
  audio: [
    [0, -2.62, 0.02, 0.85, 0, 32, 0, 0.66, 0],
    [0.9, -8, 0, 1, 0, 80, 0, 0.66, 0],
    [1, 0, -OFF, 0, 0, 0, 0, 1, 0],
    [7.2, 1.5, -3.6, 0, 0, -50, 8, 1.75, 0],
    [7.9, 1.5, 0.75, 0, 4, -30, 8, 1.75, 0],
    [9.2, 1.45, 0.75, 0, 4, 24, 0, 1.5, 1],
    [9.7, 1.45, 0.75, 0, 4, 30, 0, 1.5, 1],
    [10.1, 1.5, 0.75, 0, 0, 40, 0, 1.6, 0],
    [10.5, 1.6, 5.4, 0, -20, 60, 0, 1.6, 0],
    [10.6, 0, OFF, 0, 0, 0, 0, 1, 0],
  ],
  watch: [
    [0, 1.62, 0, 1.25, 0, -18, 0, 0.52, 0.8],
    [0.9, 6.5, 0, 1.6, 0, -40, 0, 0.52, 0],
    [1, 0, -OFF, 0, 0, 0, 0, 1, 0],
    [10.1, 1.5, -3.4, 0.6, 0, -50, 0, 1.7, 0],
    [10.8, 1.5, 0.55, 0.6, 0, -28, 0, 1.75, 0],
    [12.2, 1.5, 0.5, 0.8, 0, 8, 0, 1.85, 1],
    [12.8, 1.5, 0.5, 0.8, 0, 12, 0, 1.85, 1],
    [13.4, 1.6, 5.4, 0.6, -20, 40, 0, 1.8, 1],
    [13.5, 0, OFF, 0, 0, 0, 0, 1, 1],
  ],
}
/* the sun: [at, x, y, radius] */
const SUN: Track = [
  [0, 1.9, 1.22, 1.5],
  [0.9, 1.6, -3, 1.5],
  [10.2, 2.2, -3.4, 2.2],
  [10.9, 2.2, -2.2, 2.2],
  [12.2, 2.2, 1.85, 2.2],
  [12.9, 2.2, 2.05, 2.2],
  [13.6, 2.3, 8, 2],
  [16, 2.3, 9, 2],
]

function sample(keys: Track, s: number, out: number[]) {
  let i = 0
  while (i < keys.length - 2 && s > keys[i + 1][0]) i++
  const a = keys[i],
    b = keys[i + 1],
    t = smoothstep(s, a[0], b[0])
  for (let j = 1; j < a.length; j++) out[j - 1] = lerp(a[j], b[j], t)
  return out
}

function makeRenderer(canvas: HTMLCanvasElement) {
  const r = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  r.toneMapping = THREE.ACESFilmicToneMapping
  r.toneMappingExposure = 1
  return r
}

type Item = { k: Kind; o: THREE.Group; s: ReturnType<typeof K.shadow>; v: number[] }
type Screen = THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>

export class Stage {
  w = 0
  h = 0
  private r: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60)
  private key = new THREE.DirectionalLight(0xffffff, 1)
  private rim = new THREE.PointLight(K.SUN, 0, 14, 1.4)
  private sun: THREE.Mesh
  private items: Item[]
  private night: Screen
  private day: Screen
  private v4: number[] = []
  private narrow = false
  private fit = 1

  constructor(canvas: HTMLCanvasElement) {
    this.r = makeRenderer(canvas)
    K.studio(this.r, this.scene)
    this.key.position.set(-3, 6, 5)
    this.scene.add(this.key, this.rim)
    this.sun = new THREE.Mesh(
      new THREE.CircleGeometry(1, 120),
      new THREE.MeshBasicMaterial({ color: K.SUN, toneMapped: false }),
    )
    this.sun.position.z = -3.4
    this.scene.add(this.sun)
    const B: Record<Kind, THREE.Group> = {
      tv: K.tv(),
      tablet: K.tablet(),
      speaker: K.speaker(),
      laptop: K.laptop({ body: K.mat.silver }),
      phone: K.phone({
        body: K.mat.silver,
        back: new THREE.MeshPhysicalMaterial({ color: 0xc4c5ca, roughness: 0.4 }),
      }),
      audio: K.headphones({ shell: K.mat.silver }),
      watch: K.watch(),
    }
    const sh: Record<Kind, [number, number]> = {
      tv: [4.4, 1.2],
      tablet: [2.2, 0.9],
      speaker: [1.5, 1.5],
      laptop: [4.2, 3],
      phone: [1.2, 0.5],
      audio: [1.9, 0.8],
      watch: [1.1, 1.4],
    }
    this.items = (Object.keys(B) as Kind[]).map((k) => {
      const o = B[k],
        s = K.shadow(...sh[k])
      this.scene.add(o, s)
      return { k, o, s, v: [] }
    })
    this.night = B.tv.userData.screen
    /* the day wallpaper fades over the night one on the television */
    this.day = this.night.clone()
    this.day.material = new THREE.MeshBasicMaterial({
      map: K.wallpaper(1600, 912, { day: true, sun: 0.52 }),
      transparent: true,
      opacity: 0,
      toneMapped: false,
    })
    this.day.position.z += 0.002
    B.tv.add(this.day)
  }
  size(w: number, h: number) {
    this.w = w
    this.h = h
    this.r.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    this.r.setSize(w, h, false)
    this.cam.aspect = w / h
    this.narrow = w / h < 1
    this.fit = this.narrow ? 1 : Math.min(1, w / h / 1.6)
  }
  /* s: scroll in viewports · t: seconds, for idle float · intro 0…1 */
  render(s: number, t = 0, intro = 1, dark = false) {
    const n = this.narrow,
      k = this.fit,
      { cam } = this
    const night = 1 - smoothstep(s, 11, 12.3)
    const hero = 1 - smoothstep(s, 0.1, 0.9)
    /* portrait: pull the camera back in the hero so the line-up fits, stack product under text later */
    const z = n ? lerp(10.5, 16, hero) : lerp(9.3, 8.1, hero) / k
    const cy = n ? lerp(2.55, 2.5, hero) : lerp(1.5, 1.6, hero)
    const e = 1 - Math.pow(1 - intro, 3)
    cam.position.set(lerp(2.2, 0, e), cy + 0.35 + (1 - e) * 0.5, lerp(z * 0.62, z, e))
    cam.lookAt(0, cy, 0)
    cam.updateProjectionMatrix()
    const env = lerp(0.95, 0.72, night),
      wake = smoothstep(intro, 0.12, 0.9)
    this.scene.environmentIntensity = env * lerp(0.05, 1, wake)
    this.key.intensity = lerp(1.9, 1.15, night) * wake
    const S = sample(SUN, s, this.v4)
    const sx = n ? (s > 1 ? 0 : S[0] * 0.5) : S[0],
      rise = lerp(-3.2, 0, smoothstep(intro, 0, 0.75))
    const sc = n ? (s > 5 ? 0.56 : 1) : 1
    this.sun.position.x = sx
    this.sun.position.y = (n && s > 5 ? S[1] - 1.1 : S[1]) + rise
    this.sun.scale.setScalar(S[2] * sc)
    this.rim.position.set(sx, this.sun.position.y + 0.3, -1.2)
    this.rim.intensity = 40 * smoothstep(this.sun.position.y, -2.4, 0.6) * lerp(0.25, 1, night)
    for (const it of this.items) {
      const v = sample(TRACKS[it.k], s, it.v),
        { o } = it
      const [, , zz, rx, ry, rz, , act] = v
      let [x, y] = v,
        scale = v[6]
      const feature = smoothstep(s, 0.4, 1)
      if (n) {
        x = s < 1 ? x * 0.62 : it.k === 'tv' ? 0 : (x - 1.5) * 0.5
        scale *= lerp(
          0.66,
          it.k === 'tv'
            ? 0.66
            : it.k === 'laptop'
              ? 0.74
              : it.k === 'audio'
                ? 0.68
                : it.k === 'watch'
                  ? 0.68
                  : 0.84,
          feature,
        )
        if (s > 1) y = y * 0.9 + (it.k === 'tv' ? 0.3 : it.k === 'watch' ? -0.15 : 0)
      }
      o.visible = Math.abs(y) < 7
      it.s.visible = false
      if (!o.visible) continue
      const drop = s < 1 ? 1 : 0
      o.position.set(x, y + (drop ? 0 : Math.sin(t * 0.9) * 0.02), zz)
      o.rotation.set(rad(rx), rad(ry), rad(rz))
      o.scale.setScalar(scale)
      if (it.k === 'laptop')
        o.userData.set({ open: s < 0.95 && intro < 1 ? act * smoothstep(intro, 0.3, 0.85) : act })
      if (it.k === 'phone') o.userData.set({ explode: act })
      if (it.k === 'audio') o.userData.set({ part: act })
      if (it.k === 'watch') o.userData.set({ time: s < 1 ? 5.97 : lerp(0, 10.15, act) })
      if (it.k === 'tv') {
        this.day.material.opacity = dark ? 0 : smoothstep(s, 14, 14.8)
        if (s < 1) this.night.material.color.setScalar(smoothstep(intro, 0.25, 0.6))
        else this.night.material.color.setScalar(1)
        if (act > 0) {
          /* fly into the screen until it fills the viewport */
          const wy = o.position.y + (0.26 + 1.06) * scale
          const H = Math.min(2.08 * scale, (3.66 * scale) / cam.aspect) * 0.97,
            d = H / 2 / Math.tan(rad(15)),
            p = act * act * (3 - 2 * act)
          cam.position.set(0, lerp(cam.position.y, wy, p), lerp(cam.position.z, zz + d, p))
          cam.lookAt(0, lerp(cy, wy, p), -1)
          cam.updateProjectionMatrix()
        }
      }
      if (y < 0.3 && y > -0.5 && s < 1) {
        it.s.visible = true
        it.s.position.set(x, 0.002, zz)
        it.s.scale.setScalar(scale)
        it.s.rotation.z = rad(ry)
        it.s.material.opacity = (1 - feature) * wake
      }
    }
    this.r.render(this.scene, cam)
    return night
  }
  /* screen position of a part, for the exploded-view labels */
  project(part: string, dx = 0, dy = 0) {
    const p = this.items.find((i) => i.k === 'phone')!.o.userData.parts[part] as THREE.Object3D,
      v = new THREE.Vector3(dx, dy, 0)
    p.localToWorld(v).project(this.cam)
    return [(v.x / 2 + 0.5) * this.w, (0.5 - v.y / 2) * this.h]
  }
  dispose() {
    this.r.dispose()
  }
}

/* ── single product viewer for product pages: drag to turn, slider to act ─ */
export type LiveKind = 'laptop' | 'phone' | 'audio' | 'watch' | 'tv' | 'tablet' | 'speaker' | 'buds'
const BUILD: Record<LiveKind, [() => THREE.Group, keyof K.Pose | null, number, number]> = {
  laptop: [() => K.laptop({ day: true }), 'open', -28, 1],
  phone: [() => K.phone({ day: true }), 'explode', -32, 0],
  audio: [() => K.headphones(), 'part', -34, 0],
  watch: [() => K.watch(), 'time', -26, 10.15],
  tv: [() => K.tv({ day: true }), null, -18, 0],
  tablet: [() => K.tablet({ day: true }), null, -24, 0],
  speaker: [() => K.speaker(), null, 0, 0],
  buds: [() => K.buds(), null, -20, 0],
}
export class Viewer {
  private r: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60)
  private turn = new THREE.Group()
  private o: THREE.Group
  private act: keyof K.Pose | null
  private s: THREE.Vector3
  private ry: number
  private ty: number
  private value: number
  private target: number
  private w = 0
  private h = 0
  private dirty = true
  private raf = 0
  private canvas: HTMLCanvasElement
  private ears = new AbortController()

  constructor(canvas: HTMLCanvasElement, kind: LiveKind) {
    const [make, act, ry, start] = BUILD[kind]
    this.r = makeRenderer(canvas)
    K.studio(this.r, this.scene)
    this.scene.environmentIntensity = 0.95
    const key = new THREE.DirectionalLight(0xffffff, 1.7)
    key.position.set(3, 6, 5)
    this.scene.add(key)
    this.o = make()
    this.turn.add(this.o)
    this.scene.add(this.turn)
    this.act = act
    if (act) this.o.userData.set({ [act]: start })
    const b = new THREE.Box3().setFromObject(this.o),
      c = b.getCenter(new THREE.Vector3())
    this.s = b.getSize(new THREE.Vector3())
    this.o.position.set(-c.x, -c.y, -c.z)
    const sh = K.shadow(this.s.x * 1.4, Math.max(this.s.z * 1.5, this.s.x * 0.35))
    sh.position.y = -this.s.y / 2 - 0.01
    this.scene.add(sh)
    this.ry = rad(ry)
    this.ty = this.ry
    this.value = start
    this.target = start
    let down: number | null = null
    const on = { signal: this.ears.signal }
    canvas.addEventListener(
      'pointerdown',
      (e) => {
        down = e.clientX
        canvas.setPointerCapture(e.pointerId)
      },
      on,
    )
    canvas.addEventListener(
      'pointermove',
      (e) => {
        if (down !== null) {
          this.ty += (e.clientX - down) * 0.01
          down = e.clientX
        }
      },
      on,
    )
    for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, () => (down = null), on)
    canvas.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'ArrowLeft') this.ty -= 0.25
        if (e.key === 'ArrowRight') this.ty += 0.25
      },
      on,
    )
    this.canvas = canvas
    this.raf = requestAnimationFrame(this.loop)
  }
  set(v: number) {
    this.target = v
  }
  dispose() {
    cancelAnimationFrame(this.raf)
    this.ears.abort()
    this.r.dispose()
  }
  private loop = () => {
    this.raf = requestAnimationFrame(this.loop)
    const w = this.canvas.clientWidth,
      h = this.canvas.clientHeight
    if (!w) return
    if (w !== this.w || h !== this.h) {
      this.w = w
      this.h = h
      this.r.setPixelRatio(Math.min(devicePixelRatio, 1.75))
      this.r.setSize(w, h, false)
      this.cam.aspect = w / h
      this.dirty = true
    }
    const dy = this.ty - this.ry,
      dv = this.target - this.value
    if (Math.abs(dy) + Math.abs(dv) < 1e-4 && !this.dirty) return
    this.dirty = false
    this.ry += reduced ? dy : dy * 0.14
    this.value += reduced ? dv : dv * 0.14
    if (this.act) this.o.userData.set({ [this.act]: this.value })
    this.turn.rotation.y = this.ry
    const ex = this.act === 'explode' || this.act === 'part' ? 1 + this.value * 0.45 : 1,
      t = Math.tan(rad(13)) * 2
    const d =
      Math.max(
        (this.s.y * 1.3 * ex) / t,
        (Math.max(this.s.x, this.s.z * 0.8) * 1.22 * ex) / t / this.cam.aspect,
      ) +
      this.s.z / 2
    this.cam.position.set(0, d * 0.16, d)
    this.cam.lookAt(0, 0, 0)
    this.cam.updateProjectionMatrix()
    this.r.render(this.scene, this.cam)
  }
}
