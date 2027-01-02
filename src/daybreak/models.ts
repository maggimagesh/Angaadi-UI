/* Every product on the site, modelled in code. No downloaded meshes.
   Convention: a product stands on y = 0 and faces +z. Builders return a Group;
   the ones with moving parts carry userData.set({...}) to pose them. */
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const SUN = 0xff5a2b

/* how far each moving part has travelled; every model reads only its own key */
export type Pose = { open?: number; explode?: number; part?: number; time?: number }

/* ── materials ─────────────────────────────────────────────────────────── */
const std = (
  color: number,
  roughness: number,
  metalness: number,
  extra: THREE.MeshPhysicalMaterialParameters = {},
) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness, ...extra })
export const mat = {
  silver: std(0xd4d5d9, 0.3, 1),
  graphite: std(0x56575d, 0.34, 1),
  dark: std(0x1b1c1f, 0.5, 0.4),
  soft: std(0x222327, 0.85, 0),
  key: std(0x101114, 0.7, 0),
  glass: std(0x050506, 0.06, 0, { clearcoat: 1, clearcoatRoughness: 0.03 }),
  white: std(0xeeeef0, 0.42, 0, { clearcoat: 0.4, clearcoatRoughness: 0.3 }),
  fabric: std(0x3a3b40, 0.95, 0),
  sun: std(SUN, 0.45, 0),
  copper: std(0xb9bac0, 0.25, 1),
  board: std(0x2c2e33, 0.6, 0.2),
}

/* ── geometry helpers ──────────────────────────────────────────────────── */
function corners(w: number, h: number, r: number): THREE.Vector2[] {
  r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3)
  const pts: THREE.Vector2[] = [],
    N = 18
  ;[
    [1, -1, -0.5],
    [1, 1, 0],
    [-1, 1, 0.5],
    [-1, -1, 1],
  ].forEach(([sx, sy, q]) => {
    for (let i = 0; i <= N; i++) {
      const a = (q + (i / N) * 0.5) * Math.PI
      pts.push(new THREE.Vector2(sx * (w / 2 - r) + Math.cos(a) * r, sy * (h / 2 - r) + Math.sin(a) * r))
    }
  })
  return pts
}
const rrect = (w: number, h: number, r: number) => new THREE.Shape(corners(w, h, r))
const rhole = (w: number, h: number, r: number) => new THREE.Path(corners(w, h, r))
/* rounded slab, centred, thickness along z */
function slab(
  w: number,
  h: number,
  d: number,
  r: number,
  m: THREE.Material,
  bevel = Math.min(0.018, d * 0.4),
) {
  const big = bevel > 0.04
  let g: THREE.BufferGeometry = new THREE.ExtrudeGeometry(
    rrect(w - bevel * 2, h - bevel * 2, Math.max(0.01, r - bevel)),
    {
      depth: d - bevel * 2,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: big ? 8 : 4,
      curveSegments: 20,
    },
  )
  if (big) g = toCreasedNormals(g, 0.6)
  g.translate(0, 0, -(d - bevel * 2) / 2)
  return new THREE.Mesh(g, m)
}
/* flat rounded panel with 0..1 uvs, for screens */
function panel<M extends THREE.Material>(w: number, h: number, r: number, m: M) {
  const g = new THREE.ShapeGeometry(rrect(w, h, r), 20)
  const p = g.attributes.position,
    uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5)
  return new THREE.Mesh(g, m)
}
const cyl = (r1: number, r2: number, h: number, m: THREE.Material, seg = 64) =>
  new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m)
const lathe = (pts: [number, number][], m: THREE.Material) =>
  new THREE.Mesh(
    new THREE.LatheGeometry(
      pts.map((p) => new THREE.Vector2(...p)),
      72,
    ),
    m,
  )
function at<O extends THREE.Object3D>(o: O, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0): O {
  o.position.set(x, y, z)
  o.rotation.set(rx, ry, rz)
  return o
}
const group = (...c: THREE.Object3D[]) => {
  const g = new THREE.Group()
  g.add(...c)
  return g
}

/* ── the wallpaper: one sun over grey dunes ────────────────────────────── */
type Paint = (x: CanvasRenderingContext2D, w: number, h: number) => void
export function wallpaper(
  w: number,
  h: number,
  { day = false, sun = 0.52, ui }: { day?: boolean; sun?: number; ui?: Paint } = {},
) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const x = c.getContext('2d')!
  const sky = x.createLinearGradient(0, 0, 0, h)
  if (day) {
    sky.addColorStop(0, '#dcdde1')
    sky.addColorStop(1, '#f7f7f8')
  } else {
    sky.addColorStop(0, '#0c0d10')
    sky.addColorStop(1, '#34353b')
  }
  x.fillStyle = sky
  x.fillRect(0, 0, w, h)
  const R = Math.min(w, h) * 0.26
  x.fillStyle = '#ff5a2b'
  x.beginPath()
  x.arc(w * 0.5, h * sun, R, 0, 7)
  x.fill()
  const tone = day ? ['#c9cace', '#a9aab0', '#85868d'] : ['#26272c', '#18191d', '#0d0e11']
  tone.forEach((t, i) => {
    const y = h * (0.62 + i * 0.12),
      a = h * 0.07
    x.fillStyle = t
    x.beginPath()
    x.moveTo(0, h)
    x.lineTo(0, y + a * Math.sin(i * 2.1))
    x.bezierCurveTo(w * 0.3, y - a * (1.6 - i * 0.5), w * 0.55, y + a * 1.6, w, y - a * Math.cos(i * 1.7))
    x.lineTo(w, h)
    x.fill()
  })
  if (ui) ui(x, w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}
const screenMat = (tex: THREE.Texture, glow = 1) => {
  const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
  m.color.setScalar(glow)
  return m
}
const lockUI: Paint = (x, w, h) => {
  x.fillStyle = '#fff'
  x.textAlign = 'center'
  x.font = `600 ${w * 0.24}px "Mona Sans Daybreak",sans-serif`
  x.fillText('5:58', w / 2, h * 0.2)
}

/* ── laptop: open 0…1 lifts the lid ────────────────────────────────────── */
type Look = { body?: THREE.Material; day?: boolean }
export function laptop({ body = mat.silver, open = 1, day = false }: Look & { open?: number } = {}) {
  const W = 3.04,
    D = 2.12,
    g = new THREE.Group()
  const base = at(slab(W, D, 0.1, 0.13, body, 0.03), 0, 0.06, 0, -Math.PI / 2)
  g.add(base)
  g.add(at(slab(W * 0.88, D * 0.47, 0.012, 0.05, mat.key), 0, 0.107, -0.32, -Math.PI / 2))
  /* keys */
  const kg = new THREE.ExtrudeGeometry(rrect(0.158, 0.148, 0.025), {
    depth: 0.012,
    bevelEnabled: true,
    bevelSize: 0.004,
    bevelThickness: 0.004,
    bevelSegments: 1,
    curveSegments: 4,
  })
  kg.rotateX(-Math.PI / 2)
  const rows = 5,
    cols = 14,
    keys = new THREE.InstancedMesh(kg, mat.dark, rows * cols + 7)
  const M = new THREE.Matrix4()
  let n = 0
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      keys.setMatrixAt(n++, M.makeTranslation(-1.2025 + c * 0.185, 0.113, -0.72 + r * 0.168))
  for (const [x, s] of [
    [-1.2, 1],
    [-1.01, 1],
    [-0.8, 1.15],
    [0, 5.9],
    [0.8, 1.15],
    [1.01, 1],
    [1.2, 1],
  ])
    keys.setMatrixAt(n++, M.makeScale(s, 1, 1).setPosition(x, 0.113, 0.122))
  g.add(keys)
  g.add(
    at(
      slab(1.12, 0.66, 0.008, 0.05, body === mat.silver ? std(0xc6c7cc, 0.38, 1) : mat.graphite),
      0,
      0.108,
      0.62,
      -Math.PI / 2,
    ),
  )
  /* lid, hinged at the back edge */
  const lid = at(new THREE.Group(), 0, 0.12, -D / 2 + 0.06)
  const LH = 2.0
  lid.add(at(slab(W, LH, 0.05, 0.13, body, 0.018), 0, LH / 2, -0.028))
  lid.add(at(panel(W - 0.03, LH - 0.03, 0.12, mat.glass), 0, LH / 2, -0.0015))
  const tex = wallpaper(1280, 832, { day, sun: 0.5 })
  const scr = at(panel(W - 0.14, LH - 0.14, 0.07, screenMat(tex)), 0, LH / 2, 0.0015)
  lid.add(scr, at(panel(0.3, 0.07, 0.025, mat.glass), 0, LH - 0.1, 0.003))
  lid.add(at(cyl(0.035, 0.035, W * 0.8, mat.dark), 0, -0.01, -0.02, 0, 0, Math.PI / 2))
  g.add(lid)
  const light = new THREE.PointLight(0xffd9cb, 0, 5, 1.6)
  light.position.set(0, 0.9, 0.5)
  lid.add(light)
  g.userData.screen = scr
  g.userData.set = ({ open: o = 1 }: Pose) => {
    lid.rotation.x = Math.PI / 2 - o * 1.93
    const on = THREE.MathUtils.smoothstep(o, 0.25, 0.8)
    scr.material.color.setScalar(on)
    light.intensity = on * 2.2
  }
  g.userData.set({ open })
  return g
}

/* ── phone: explode 0…1 separates the layers ───────────────────────────── */
export function phone({
  body = mat.graphite,
  back = std(0x2b2c31, 0.42, 0.1, { clearcoat: 0.5 }),
  day = false,
}: Look & { back?: THREE.Material } = {}) {
  const W = 0.76,
    H = 1.58,
    R = 0.14,
    g = new THREE.Group(),
    rig = at(new THREE.Group(), 0, H / 2, 0)
  g.add(rig)
  const ring = rrect(W - 0.02, H - 0.02, R - 0.01)
  ring.holes.push(rhole(W - 0.09, H - 0.09, R - 0.045))
  const fg = new THREE.ExtrudeGeometry(ring, {
    depth: 0.052,
    bevelEnabled: true,
    bevelSize: 0.01,
    bevelThickness: 0.01,
    bevelSegments: 4,
    curveSegments: 20,
  })
  fg.translate(0, 0, -0.026)
  const frame = group(
    new THREE.Mesh(fg, body),
    at(slab(0.016, 0.2, 0.03, 0.007, body), W / 2 + 0.002, 0.2),
    at(slab(0.016, 0.34, 0.03, 0.007, body), W / 2 + 0.002, -0.14),
  )
  const front = group(at(slab(W - 0.012, H - 0.012, 0.012, R, mat.glass, 0.004), 0, 0, 0.038))
  const display = at(
    panel(W - 0.07, H - 0.07, R - 0.035, screenMat(wallpaper(560, 1180, { day, sun: 0.48, ui: lockUI }))),
    0,
    0,
    0.0455,
  )
  front.add(
    at(new THREE.Mesh(new THREE.CircleGeometry(0.02, 24), mat.glass), 0, H / 2 - 0.1, 0.0465),
    display,
  )
  /* a second, thin emissive panel revealed once the cover glass lifts */
  const oled = group(slab(W - 0.1, H - 0.1, 0.008, R - 0.05, std(0x8d8f96, 0.25, 1), 0.003))
  const cells = group(
    at(slab(0.4, 0.86, 0.028, 0.04, std(0x3b3c42, 0.55, 0.1)), -0.1, -0.2),
    at(slab(0.3, 0.03, 0.03, 0.004, mat.sun), -0.1, 0.19, 0.002),
    at(slab(0.18, 1.1, 0.014, 0.02, mat.board), 0.22, -0.02),
    at(slab(0.58, 0.34, 0.014, 0.03, mat.board), 0, 0.5),
    at(slab(0.15, 0.15, 0.03, 0.012, mat.copper), 0.08, 0.46, 0.008),
    at(slab(0.1, 0.07, 0.024, 0.008, mat.dark), 0.24, 0.52, 0.008),
    at(slab(0.08, 0.05, 0.022, 0.006, mat.copper), 0.22, 0.2, 0.006),
    at(slab(0.5, 0.1, 0.02, 0.02, mat.copper), 0, -0.68),
  )
  const visor = group(at(slab(W - 0.01, 0.19, 0.035, 0.05, body), 0, 0, 0))
  visor.add(at(slab(0.36, 0.13, 0.012, 0.062, mat.glass, 0.004), -0.12, 0, -0.018))
  for (const x of [-0.22, -0.05])
    visor.add(
      at(cyl(0.042, 0.042, 0.01, std(0x17181c, 0.1, 0.6)), x, 0, -0.026, Math.PI / 2),
      at(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.005, 12, 40), mat.copper), x, 0, -0.03),
    )
  visor.add(at(cyl(0.018, 0.018, 0.01, std(0xffffff, 0.3, 0)), 0.17, 0, -0.02, Math.PI / 2))
  const shell = group(
    at(slab(W - 0.014, H - 0.014, 0.014, R, back, 0.006), 0, 0, -0.036),
    at(visor, 0, 0.52, -0.05),
  )
  rig.add(front, oled, cells, frame, shell)
  g.userData.parts = { front, oled, cells, frame, shell }
  g.userData.set = ({ explode: e = 0 }: Pose) => {
    front.position.z = e * 0.95
    oled.position.z = e * 0.5
    frame.position.z = e * 0.08
    cells.position.z = -e * 0.36
    shell.position.z = -e * 0.85
    oled.visible = cells.visible = e > 0.01
  }
  g.userData.set({})
  return g
}

export function tablet({ body = mat.silver, day = false }: Look = {}) {
  const g = new THREE.Group(),
    rig = at(new THREE.Group(), 0, 0.98, 0, -0.2)
  rig.add(
    slab(1.42, 1.98, 0.06, 0.11, body),
    at(panel(1.39, 1.95, 0.1, mat.glass), 0, 0, 0.031),
    at(panel(1.27, 1.83, 0.05, screenMat(wallpaper(768, 1108, { day, sun: 0.5 }))), 0, 0, 0.0325),
  )
  g.add(rig)
  return g
}

/* ── over-ear headphones: part 0…1 slides cushion, driver and cup apart ── */
export function headphones({
  shell = mat.graphite,
  pad = mat.soft,
}: { shell?: THREE.Material; pad?: THREE.Material } = {}) {
  const g = new THREE.Group(),
    rig = at(new THREE.Group(), 0, 0.5, 0)
  g.add(rig)
  const arc = (r: number, t: number, m: THREE.Material, from = 0.12) =>
    at(new THREE.Mesh(new THREE.TorusGeometry(r, t, 20, 90, Math.PI - from * 2), m), 0, 0.42, 0, 0, 0, from)
  const band = arc(0.7, 0.045, shell)
  band.scale.z = 1.9
  const cushion = arc(0.655, 0.035, pad, 0.5)
  cushion.scale.z = 2.4
  rig.add(band, cushion)
  const sides = [-1, 1].map((s) => {
    const side = at(new THREE.Group(), s * 0.72, 0.1, 0)
    side.add(at(slab(0.035, 0.42, 0.11, 0.017, mat.copper), -s * 0.03, 0.34, 0, 0, 0, s * 0.06))
    const cup = group(
      at(
        lathe(
          [
            [0, 0.11],
            [0.22, 0.105],
            [0.31, 0.075],
            [0.35, 0.02],
            [0.345, -0.05],
            [0.3, -0.07],
            [0, -0.07],
          ],
          shell,
        ),
        0,
        0,
        0,
        0,
        0,
        (-s * Math.PI) / 2,
      ),
    )
    const accent = at(
      new THREE.Mesh(new THREE.TorusGeometry(0.222, 0.006, 10, 64), mat.copper),
      s * 0.106,
      0,
      0,
      0,
      Math.PI / 2,
    )
    cup.add(accent)
    const driver = group(
      at(cyl(0.22, 0.22, 0.02, mat.copper), 0, 0, 0, 0, 0, Math.PI / 2),
      at(cyl(0.17, 0.12, 0.035, mat.sun), -s * 0.02, 0, 0, 0, 0, (s * Math.PI) / 2),
      at(new THREE.Mesh(new THREE.SphereGeometry(0.055, 32, 16), mat.copper), -s * 0.035, 0, 0),
    )
    const ear = at(
      new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.088, 24, 72), pad),
      -s * 0.12,
      0,
      0,
      0,
      Math.PI / 2,
    )
    ear.scale.z = 1
    side.add(cup, driver, ear)
    rig.add(side)
    return { s, cup, driver, ear, side }
  })
  g.userData.parts = sides[1]
  g.userData.set = ({ part: p = 0 }: Pose) =>
    sides.forEach(({ s, cup, driver, ear }) => {
      cup.position.x = s * p * 0.55
      driver.position.x = s * (p * 0.2)
      ear.position.x = -s * (0.12 - p * 0.02)
      driver.visible = p > 0.01
    })
  g.userData.set({})
  return g
}

/* ── watch: time is the hour shown, 0…12 ───────────────────────────────── */
export function watch({
  body = mat.silver,
  strap = mat.soft,
}: { body?: THREE.Material; strap?: THREE.Material } = {}) {
  const g = new THREE.Group(),
    rig = at(new THREE.Group(), 0, 0.66, 0)
  g.add(rig)
  const W = 0.78,
    H = 0.92
  const oval = <P extends THREE.Path>(rx: number, ry: number, s: P): P => {
    s.absellipse(0, 0, rx, ry, 0, Math.PI * 2)
    return s
  }
  const loop = oval(0.46, 0.66, new THREE.Shape())
  loop.holes.push(oval(0.41, 0.61, new THREE.Path()))
  const sg = new THREE.ExtrudeGeometry(loop, {
    depth: 0.44,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.02,
    bevelSegments: 3,
    curveSegments: 60,
  })
  sg.translate(0, 0, -0.22)
  sg.rotateY(Math.PI / 2)
  rig.add(at(new THREE.Mesh(sg, strap), 0, 0, -0.46))
  const head = at(new THREE.Group(), 0, 0, 0.02)
  rig.add(head)
  head.add(
    slab(W, H, 0.17, 0.22, body, 0.05),
    at(slab(W - 0.05, H - 0.05, 0.04, 0.2, mat.glass, 0.018), 0, 0, 0.085),
  )
  head.add(
    at(cyl(0.065, 0.065, 0.05, body), W / 2 + 0.02, 0.17, 0, 0, 0, Math.PI / 2),
    at(cyl(0.05, 0.05, 0.054, mat.sun), W / 2 + 0.021, 0.17, 0, 0, 0, Math.PI / 2),
    at(slab(0.02, 0.24, 0.05, 0.01, body), W / 2, -0.14),
  )
  /* face */
  const z = 0.108,
    flat = (c: number) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false })
  const face = at(new THREE.Group(), 0, 0, z)
  head.add(face)
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2,
      big = i % 5 === 0
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(big ? 0.012 : 0.005, big ? 0.05 : 0.025),
      flat(big ? 0xffffff : 0x8b8c92),
    )
    face.add(at(m, Math.sin(a) * 0.3, Math.cos(a) * 0.3, 0, 0, 0, -a))
  }
  const sunDot = new THREE.Mesh(new THREE.CircleGeometry(0.05, 40), flat(SUN))
  face.add(sunDot)
  const hand = (w: number, l: number, c: number, zz: number) => {
    const h = at(new THREE.Group(), 0, 0, zz)
    h.add(at(panel(w, l, w / 2, flat(c)), 0, l / 2 - 0.02))
    face.add(h)
    return h
  }
  const hh = hand(0.03, 0.18, 0xffffff, 0.002),
    mh = hand(0.022, 0.27, 0xffffff, 0.004)
  face.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.024, 30), flat(0xffffff)), 0, 0, 0.006))
  g.userData.head = head
  g.userData.set = ({ time: t = 10.15 }: Pose) => {
    hh.rotation.z = -(t / 12) * Math.PI * 2
    mh.rotation.z = -(t % 1) * Math.PI * 2
    const a = -(t / 12) * Math.PI * 2
    sunDot.position.set(-Math.sin(a) * 0.215, Math.cos(a) * 0.215, 0.001)
  }
  g.userData.set({})
  return g
}

export function tv({ day = false, stand = true } = {}) {
  const W = 3.7,
    H = 2.12,
    y = stand ? 0.26 : 0,
    g = new THREE.Group()
  g.add(at(slab(W, H, 0.06, 0.035, mat.dark, 0.014), 0, y + H / 2, 0))
  const scr = at(
    panel(W - 0.04, H - 0.04, 0.02, screenMat(wallpaper(1600, 912, { day, sun: 0.52 }))),
    0,
    y + H / 2,
    0.032,
  )
  g.add(scr)
  if (stand)
    for (const s of [-1, 1])
      g.add(
        at(slab(0.05, 0.3, 0.05, 0.01, mat.graphite), s * 1.15, 0.15, 0),
        at(slab(0.07, 0.62, 0.03, 0.012, mat.graphite), s * 1.15, 0.016, 0.06, -Math.PI / 2),
      )
  g.userData.screen = scr
  return g
}

export function buds({ shell = mat.white } = {}) {
  const g = new THREE.Group()
  const box = at(slab(0.78, 0.56, 0.3, 0.2, shell, 0.09), 0, 0.28, 0)
  g.add(box)
  const lid = at(slab(0.78, 0.26, 0.3, 0.11, shell, 0.07), 0, 0.66, -0.2, -1.1)
  g.add(lid)
  for (const s of [-1, 1]) {
    const b = at(new THREE.Group(), s * 0.19, 0.62, 0)
    b.add(
      new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 24), shell),
      at(new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.2, 8, 20), shell), 0, -0.13, 0.05),
      at(cyl(0.055, 0.045, 0.06, mat.soft), -s * 0.09, 0.02, 0.03, 0, 0, s * 1.3),
    )
    g.add(b)
  }
  g.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.018, 20), mat.sun), 0, 0.3, 0.151))
  return g
}
export function speaker({ shell = mat.fabric, h = 1.05, r = 0.42 } = {}) {
  const g = new THREE.Group()
  g.add(
    lathe(
      [
        [0, 0],
        [r - 0.06, 0],
        [r, 0.05],
        [r, h - 0.06],
        [r - 0.05, h],
        [0, h],
      ],
      shell,
    ),
  )
  const ribs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, h - 0.16, 0.014), mat.dark, 90),
    o = new THREE.Object3D()
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2
    o.position.set(Math.sin(a) * r, h / 2, Math.cos(a) * r)
    o.rotation.y = a
    o.updateMatrix()
    ribs.setMatrixAt(i, o.matrix)
  }
  g.add(
    ribs,
    at(cyl(r - 0.06, r - 0.06, 0.012, mat.glass), 0, h + 0.002, 0),
    at(new THREE.Mesh(new THREE.TorusGeometry(r - 0.1, 0.008, 10, 80), mat.sun), 0, h + 0.01, 0, Math.PI / 2),
  )
  return g
}

/* ── studio: softboxes baked into an environment map ───────────────────── */
export function studio(renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
  const s = new THREE.Scene(),
    box = (w: number, h: number, x: number, y: number, z: number, k: number) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide }),
      )
      m.position.set(x, y, z)
      m.lookAt(0, 0, 0)
      s.add(m)
    }
  s.background = new THREE.Color(0.06, 0.06, 0.065)
  box(7, 3, 0, 7, 1, 7)
  box(2, 6, -7, 2, 2, 5)
  box(1.2, 6, 7, 2, 1, 8)
  box(8, 1, 0, 2, 8, 1.4)
  box(10, 3, 0, 1, -8, 1.6)
  box(12, 12, 0, -6, 0, 0.25)
  const p = new THREE.PMREMGenerator(renderer)
  scene.environment = p.fromScene(s, 0.03).texture
  p.dispose()
}
let shadowTex: THREE.CanvasTexture | undefined
export function shadow(w: number, d: number) {
  if (!shadowTex) {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const x = c.getContext('2d')!,
      r = x.createRadialGradient(128, 128, 0, 128, 128, 128)
    r.addColorStop(0, 'rgba(0,0,0,.75)')
    r.addColorStop(0.45, 'rgba(0,0,0,.35)')
    r.addColorStop(1, 'rgba(0,0,0,0)')
    x.fillStyle = r
    x.fillRect(0, 0, 256, 256)
    shadowTex = new THREE.CanvasTexture(c)
  }
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
  )
  m.rotation.x = -Math.PI / 2
  m.position.y = 0.002
  return m
}
