import { snapshot } from './capture.js'
let furnished = Promise.resolve()
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { loadModels, place } from './models.js'
import { atlas, rand, texture, wood, rug, windowView, landscape, plaster, light } from './textures.js'
const $ = (s) => document.querySelector(s),
  main = $('main'),
  view = $('#view'),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(65, 1, 0.035, 36)
let turnTime = 0,
  turnFrom = 0,
  r,
  record,
  earth,
  screen,
  roller,
  movie,
  poster,
  books = [],
  frames = [],
  dirty = true,
  play = false,
  angle = 0,
  open = 0,
  globeTarget = 0,
  extract = -1,
  shade
const dark = wood('#583323'),
  oak = wood('#905433'),
  walnut = wood('#70412a'),
  gold = 0xc5934b,
  paper = 0xf2d8aa,
  red = 0x752e23,
  ink = 0x2e211b,
  green = 0x52503a
const upholstery = new T.MeshStandardMaterial({ color: green }),
  materials = new Map(),
  geos = new Map()
function mat(c) {
  if (c.isMaterial) return c
  if (c === gold && !materials.has(c))
    materials.set(c, new T.MeshStandardMaterial({ color: 0xdca75b, metalness: 0.42, roughness: 0.32 }))
  if (!materials.has(c))
    materials.set(
      c,
      new T.MeshStandardMaterial(c.isTexture ? { map: c } : { color: c, roughness: 0.82 }),
    )
  return materials.get(c)
}
function basic(map) {
  return new T.MeshBasicMaterial({ map })
}
function obj(g, c, x, y, z, id) {
  let m = new T.Mesh(g, mat(c))
  m.position.set(x, y, z)
  m.userData.id = id
  m.castShadow = true
  m.receiveShadow = true
  scene.add(m)
  return m
}
function geo(key, fn) {
  if (!geos.has(key)) geos.set(key, fn())
  return geos.get(key)
}
function box(x, y, z, w, h, d, c, id, a = 0) {
  let m = obj(
    a
      ? geo([w, h, d, a].join(), () => new RoundedBoxGeometry(w, h, d, 2, a))
      : geo('b', () => new T.BoxGeometry()),
    c,
    x,
    y,
    z,
    id,
  )
  if (!a) m.scale.set(w, h, d)
  return m
}
function cyl(x, y, z, r, h, c, id, top = r) {
  let m = obj(
    geo('c' + top / r, () => new T.CylinderGeometry(top / r, 1, 1, 40)),
    c,
    x,
    y,
    z,
    id,
  )
  m.scale.set(r, h, r)
  return m
}
function ball(x, y, z, r, c, id) {
  let m = obj(
    geo('s', () => new T.SphereGeometry(1, 48, 28)),
    c,
    x,
    y,
    z,
    id,
  )
  m.scale.setScalar(r)
  return m
}
function plane(x, y, z, w, h, c, id, ry = 0) {
  let m = obj(
    geo('p', () => new T.PlaneGeometry()),
    c,
    x,
    y,
    z,
    id,
  )
  m.scale.set(w, h, 1)
  m.rotation.y = ry
  m.castShadow = false
  return m
}
function model(n, x, y, z, h, ry = 0, id) {
  const m = place(n, scene, { ry }),
    b = new T.Box3().setFromObject(m),
    s = h / (b.max.y - b.min.y || 1)
  m.scale.setScalar(s)
  m.position.set(x - ((b.min.x + b.max.x) * s) / 2, y - b.min.y * s, z - ((b.min.z + b.max.z) * s) / 2)
  m.traverse((o) => (o.userData.id = id))
}
function lamp(x, y, z, id) {
  cyl(x, y + 0.035, z, 0.22, 0.07, gold, id)
  cyl(x, y + 0.41, z, 0.022, 0.8, gold, id)
  ball(x, y + 0.85, z, 0.265, gold, id).scale.y = 0.2
  cyl(x, y + 0.8, z, 0.315, 0.26, new T.MeshBasicMaterial({ color: 0xffdf9d }), id, 0.18)
  let l = new T.PointLight(0xffb04e, 3.6, 3.8)
  l.position.set(x, y + 0.62, z)
  scene.add(l)
}
function vine(x, y, z, n) {
  for (let i = 0; i < n; i++) {
    x += rand() * 0.07 - 0.035
    y -= 0.094
    let a = i % 2 ? 1 : -1
    let leaf = ball(x + a * 0.055, y, z + rand() * 0.07, 0.09, [0x5d642d, 0x414a22, 0x727138][i % 3])
    leaf.scale.set(0.069, 0.136, 0.032)
    leaf.rotation.z = a * 0.72
    leaf.rotation.y = rand() - 0.5
  }
}
function stack(x, y, z, id) {
  for (let i = 0; i < 3; i++) {
    let m = box(x, y + 0.05 + 0.107 * i, z, 0.57, 0.1, 0.39, [green, red, walnut][i], id, 0.015)
    m.rotation.y = 0.15 * i
    box(x, y + 0.05 + 0.107 * i, z, 0.54, 0.068, 0.395, paper, id).rotation.y = m.rotation.y
  }
}
let walls, boards, carpet
function build() {
  let hemi = new T.HemisphereLight(0xfff4e9, 0xffdfb7, 1.23)
  scene.add(hemi)
  const sun = new T.DirectionalLight(0xffe0ab, 2.1)
  sun.position.set(-3, 8, -4)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -8, right: 8, bottom: -8, top: 8 })
  sun.shadow.normalBias = 0.027
  scene.add(sun)
  let fill = new T.DirectionalLight(0xffefd9, 1.1)
  fill.position.set(4, 4, 5)
  scene.add(fill)
  const ceiling = 5.25
  walls = plaster()
  for (let a of [-1, 1]) {
    box(0, ceiling / 2, a * 4.08, 10.3, ceiling, 0.16, walls).castShadow = false
    box(5.08 * a, ceiling / 2, 0, 0.16, ceiling, 8.2, walls).castShadow = false
    for (let y of [0.14, ceiling - 0.16, ceiling - 0.03]) {
      box(0, y, a * 3.95, 10, 0.15, 0.1, walnut)
      box(4.95 * a, y, 0, 0.1, 0.15, 8, walnut)
    }
  }
  box(0, ceiling + 0.04, 0, 10, 0.08, 8, 0xf4dfbd).castShadow = false
  for (let z of [-3.1, -0.6, 1.9]) box(0, ceiling - 0.1, z, 10, 0.2, 0.18, dark)
  boards = ['#815135', '#75442c', '#926044', '#805139'].map(wood)
  for (let j = 0; j < 25; j++) {
    let x = -5
    while (x < 4.999) {
      let w = Math.min(5 - x, x === -5 ? 1 + (j % 3) : 3.5)
      box(x + w / 2, -0.04, -3.84 + 0.32 * j, w - 0.005, 0.08, 0.318, boards[Math.floor(rand() * 4)])
      x += w
    }
  }
  plane(0, 0.012, 0.07, 6, 4.1, (carpet = rug())).rotation.x = -Math.PI / 2
  let sunlight = new T.MeshBasicMaterial({
    map: light(),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity: 0.39,
  })
  plane(-1.6, 0.02, 0.85, 5, 4.2, sunlight).rotation.x = -Math.PI / 2
  plane(4.87, 2.18, 1.2, 4.5, 4.1, sunlight, null, -Math.PI / 2)
  // Tall window
  let cx = 0.56
  box(cx, 2.75, -3.95, 2.31, 4.19, 0.11, dark)
  plane(cx, 2.75, -3.868, 2.12, 4.0, basic(windowView()))
  for (let i = -2; i <= 2; i++) box(cx + i * 0.53, 2.75, -3.83, 0.045, 4.05, 0.07, walnut)
  for (let i = -2; i <= 2; i++) box(cx, 2.75 + i, -3.82, 2.18, 0.05, 0.08, walnut)
  box(cx, 0.72, -3.77, 2.49, 0.12, 0.43, oak)
  cyl(cx, 4.8, -3.64, 0.033, 2.92, dark).rotation.z = Math.PI / 2
  for (let a of [-1, 1])
    for (let i = 0; i < 6; i++)
      cyl(
        cx + a * (0.91 + i * 0.075),
        2.53,
        -3.65 + 0.03 * (i % 2),
        0.077,
        4.49,
        i % 2 ? 0xe3c19a : 0xffdfb3,
        undefined,
        0.05,
      )
  let wl = new T.PointLight(0xffd396, 10, 6)
  wl.position.set(0.7, 2.57, -3.27)
  scene.add(wl)
  // Shelves
  box(-3.5, 1.84, -3.88, 2.64, 3.64, 0.16, dark, 0)
  for (let x of [-4.79, -2.21]) box(x, 1.84, -3.53, 0.13, 3.64, 0.85, walnut, 0)
  for (let j = 0; j <= 6; j++) {
    let y = 0.16 + 0.57 * j
    box(-3.5, y, -3.52, 2.71, 0.095, 0.89, walnut, 0)
    if (j === 6) break
    let x = -4.69
    while (x < -2.48) {
      let w = 0.078 + rand() * 0.108,
        h = 0.315 + rand() * 0.151,
        z = -3.42 + rand() * 0.055
      let book = box(
        x + w / 2,
        y + 0.05 + h / 2,
        z,
        w,
        h,
        0.435,
        [0x644435, 0x724532, 0x3f473c, 0x9e744f, 0x533429, 0xb19871, 0x663325][Math.floor(rand() * 7)],
        0,
      )
      let group = [book]
      for (let dy of [0.124, h - 0.035])
        group.push(box(x + w / 2, y + dy, z + 0.22, w * 0.8, 0.016, 0.01, gold, 0))
      group.forEach((m) => (m.userData.base = m.position.z))
      books.push(group)
      x += w + 0.012
    }
  }
  vine(-4.7, 3.91, -3, 23)
  vine(-4.52, 3.82, -3, 10)
  vine(-2.34, 3.8, -3, 10)
  // Cove lights and walnut edging.
  for (let j = 1; j <= 6; j++) {
    let y = 0.16 + 0.57 * j
    box(-3.5, y - 0.052, -3.16, 2.42, 0.013, 0.045, new T.MeshBasicMaterial({ color: 0xffdaa0 }), 0)
    box(-3.5, y, -3.066, 2.66, 0.017, 0.012, gold, 0)
  }
  for (let x of [-4.78, -2.21]) box(x, 1.8, -3.086, 0.035, 3.45, 0.024, oak, 0)
  // Turntable
  box(-1.48, 0.62, -3.46, 1.58, 1.22, 0.89, walnut, 1)
  box(-1.48, 0.65, -3, 1.4, 0.91, 0.03, ink, 1)
  for (let i = 0; i < 32; i++)
    box(
      -2.11 + i * 0.04,
      0.62,
      -2.967,
      0.036,
      0.7 + 0.13 * rand(),
      0.08,
      [red, green, oak, ink, paper][i % 5],
      1,
    )
  box(-1.48, 1.32, -3.42, 1.48, 0.18, 0.9, oak, 1, 0.045)
  record = cyl(-1.59, 1.434, -3.4, 0.418, 0.048, 0x1b1817, 1)
  cyl(-1.59, 1.46, -3.4, 0.142, 0.012, red, 1)
  cyl(-1.59, 1.476, -3.4, 0.022, 0.04, gold, 1)
  shade = box(-1.52, 1.47, -3.4, 0.052, 0.01, 0.019, paper, 1)
  box(-0.993, 1.522, -3.36, 0.039, 0.04, 0.67, gold, 1).rotation.y = -0.36
  box(
    -1.48,
    1.83,
    -3.843,
    1.48,
    0.83,
    0.04,
    new T.MeshStandardMaterial({ color: 0x8d7558, transparent: true, opacity: 0.34 }),
    1,
  ).rotation.x = -0.18
  box(-1.47, 2.89, -3.91, 0.84, 1.03, 0.07, dark)
  box(-1.47, 2.89, -3.86, 0.77, 0.96, 0.035, paper)
  plane(-1.47, 2.89, -3.83, 0.63, 0.78, basic(texture(landscape(2))))
  for (let j = 0; j < 10; j++) {
    const groove = obj(
      new T.TorusGeometry(0.165 + j * 0.025, 0.0024, 5, 80),
      0x373231,
      -1.59,
      1.459,
      -3.4,
      1,
    )
    groove.rotation.x = Math.PI / 2
  }
  cyl(-0.946, 1.51, -3.67, 0.078, 0.105, gold, 1)
  box(-1.102, 1.502, -3.042, 0.09, 0.045, 0.13, ink, 1, 0.012)
  for (let x of [-2.05, -1.9, -0.87]) cyl(x, 1.44, -3.09, 0.043, 0.058, gold, 1)
  for (let x of [-1.88, -1.48, -1.08]) box(x, 0.62, -2.91, 0.028, 1.16, 0.1, walnut, 1)
  // Film screen, sofa and projector
  box(3.37, 3.66, -3.78, 2.97, 0.14, 0.21, ink, 2, 0.05)
  movie = basic(texture(landscape(0)))
  screen = plane(3.37, 2.76, -3.76, 2.84, 1.74, movie, 2)
  roller = box(3.37, 1.88, -3.77, 2.9, 0.075, 0.105, ink, 2)
  box(3.33, 0.36, -1.46, 2.81, 0.53, 1.17, upholstery, 2, 0.15)
  for (let x of [2.72, 3.94]) {
    box(x, 0.68, -1.57, 1.19, 0.26, 0.89, 0x787052, 2, 0.13)
    box(x, 1, -0.987, 1.25, 1.1, 0.35, upholstery, 2, 0.15).rotation.x = 0.08
  }
  for (let x of [2.015, 4.65]) box(x, 0.67, -1.48, 0.27, 0.88, 1.22, upholstery, 2, 0.12)
  box(2.63, 0.94, -1, 0.51, 1.31, 0.412, 0xc39776, 2, 0.08)
  for (let j = 0; j < 10; j++) cyl(2.42 + j * 0.047, 0.29, -0.79, 0.008, 0.15, paper, 2)
  box(3.53, 3.87, -0.61, 0.62, 0.31, 0.55, ink, 2, 0.064)
  cyl(3.53, 3.86, -0.94, 0.103, 0.15, 0xaac4bf, 2).rotation.x = 1.57
  cyl(3.53, (ceiling + 3.93) / 2, -0.61, 0.042, ceiling - 3.93, ink, 2)
  cyl(3.53, 3.86, -1.026, 0.114, 0.04, gold, 2).rotation.x = 1.57
  cyl(3.53, 3.86, -1.054, 0.091, 0.03, new T.MeshBasicMaterial({ color: 0xffeec8 }), 2).rotation.x = 1.57
  for (let i = 0; i < 8; i++) box(3.53, 3.78 + i * 0.025, -0.324, 0.41, 0.011, 0.012, 0x63513d, 2)
  for (let x of [2.57, 4.08])
    box(x, 1.09, -1.37, 0.59, 0.57, 0.26, x < 3 ? 0x843f2c : 0xcaa17d, 2, 0.11).rotation.x = -0.14
  // Globe
  let gx = -0.47,
    gz = -0.61
  cyl(gx, 0.1, gz, 0.49, 0.14, dark, 3, 0.38)
  cyl(gx, 0.55, gz, 0.14, 0.88, walnut, 3, 0.085)
  cyl(gx, 1, gz, 0.736, 0.095, oak, 3)
  cyl(gx, 1.11, gz, 0.236, 0.12, gold, 3, 0.12)
  cyl(gx, 1.27, gz, 0.044, 0.28, gold, 3)
  earth = ball(gx, 1.79, gz, 0.51, texture(atlas), 3)
  obj(new T.TorusGeometry(0.567, 0.018, 8, 80), gold, gx, 1.79, gz, 3).rotation.y = 0.47
  for (let h of [0.2, 0.37, 0.68, 0.84, 0.938]) cyl(gx, h, gz, 0.153, 0.034, gold, 3)
  for (let a of [0, 2.094, 4.189])
    box(
      gx + 0.37 * Math.sin(a),
      0.103,
      gz + 0.37 * Math.cos(a),
      0.105,
      0.11,
      0.42,
      walnut,
      3,
      0.036,
    ).rotation.y = a
  for (let k of [-1, 1]) ball(gx, 1.79 + 0.574 * k, gz, 0.042, gold, 3)
  // Gallery
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 5; i++) {
      let z = -2.24 + i * 1.03 + (j % 2) * 0.18,
        y = 1.65 + j * 0.815 + Math.sin(i * 7) * 0.07,
        w = i % 2 ? 0.52 : 0.77,
        h = i % 2 ? 0.69 : 0.54
      box(4.939, y, z, 0.076, h + 0.12, w + 0.12, dark, 4)
      box(4.89, y, z, 0.031, h + 0.074, w + 0.074, paper, 4)
      let frame = plane(4.866, y, z, w, h, basic(texture(landscape(i + j * 5))), 4, -Math.PI / 2)
      frame.userData.default = frame.material.map
      if (![0, 3, 6, 7, 10, 13].includes(i + j * 5)) {
        let finish
        frame.sampleReady = new Promise((res) => (finish = res))
        let map = new T.TextureLoader().load(
          window.sampleArt[frames.filter((f) => f.sample).length],
          () => {
            dirty = true
            finish()
          },
          undefined,
          finish,
        )
        map.colorSpace = T.SRGBColorSpace
        frame.material.map = frame.userData.default = map
        frame.sample = true
      }
      frames.push(frame)
    }
  // Writing desk
  box(3.22, 1.015, 1.57, 3.03, 0.16, 1.4, walnut, 5, 0.044)
  for (let x of [1.9, 4.54]) for (let z of [1.06, 2.08]) box(x, 0.5, z, 0.139, 1, 0.14, dark, 5)
  for (let x of [2.35, 3.24, 4.13]) {
    box(x, 0.82, 2.12, 0.849, 0.24, 0.12, walnut, 5)
    ball(x, 0.82, 2.216, 0.041, gold, 5)
  }
  lamp(4.22, 1.1, 1.47, 5)
  stack(2.21, 1.106, 1.41, 5)
  for (let x of [2.98, 3.53]) {
    box(x, 1.143, 1.82, 0.537, 0.088, 0.692, paper, 5, 0.022)
    for (let j = 0; j < 9; j++)
      box(x, 1.19, 1.57 + j * 0.053, 0.39 * rand() + 0.07, 0.004, 0.008, walnut, 5)
  }
  cyl(3.65, 1.26, 1.18, 0.126, 0.32, 0xd2b28a, 5)
  cyl(3.65, 1.425, 1.18, 0.11, 0.006, ink, 5)
  // Reading corner and entrance
  box(-4.91, 2.48, 0.11, 0.1, 1.96, 2.96, dark)
  plane(-4.84, 2.48, 0.11, 2.79, 1.79, basic(texture(landscape(3))), null, Math.PI / 2)
  box(-0.5, 1.55, 3.93, 1.92, 3.13, 0.13, dark)
  box(-0.5, 1.51, 3.845, 1.72, 3, 0.1, walnut)
  for (let y of [0.81, 2.2]) box(-0.5, y, 3.774, 1.42, 1.1, 0.05, dark)
  ball(0.18, 1.5, 3.67, 0.084, gold)
  for (let x of [-3.9, -2.56]) {
    box(x, 2.54, 3.89, 1.13, 1.47, 0.11, dark)
    plane(x, 2.54, 3.816, 1, 1.32, basic(texture(landscape(x < -3 ? 2 : 1))), null, Math.PI)
  }
  lamp(-3.36, 1.18, 3.33)
  stack(-2.69, 1.18, 3.2)
  furnished = loadModels().then(() => {
    model('ArmChair_01', -3.81, 0, 0.51, 1.58, 1.8)
    model('side_table_01', -3.76, 0, -1.05, 0.96)
    lamp(-3.76, 0.96, -1.05)
    model('gallinera_chair', 3.14, 0, 2.82, 1.57, Math.PI, 5)
    model('vintage_wooden_drawer_01', -3.21, 0, 3.32, 1.18, Math.PI)
    for (let [x, y, z, h] of [
      [-4.08, 0, -2.29, 1.77],
      [0.42, 0.79, -3.72, 1.07],
      [4.37, 0, 3.28, 1.89],
      [-4.24, 3.63, -3.37, 0.62],
    ])
      model('potted_plant_04', x, y, z, h)
    model('ceramic_vase_03', 2.62, 1.1, 1.19, 0.62, 0, 5)
    r.shadowMap.needsUpdate = true
    dirty = true
  })
}
export const names = ['书架', '唱片机', '放映机', '地球仪', '记忆墙', '书桌']
const targets = [
  [-3.48, 2.07, -3],
  [-1.6, 1.46, -3.4],
  [3.53, 3.87, -0.61],
  [-0.47, 1.79, -0.61],
  [4.75, 2.6, -1.12],
  [2.53, 1.57, 1.49],
]
const stops = [
  [-3.43, 1.74, -0.21],
  [-1.67, 1.94, -1.24],
  [3.35, 1.79, -2.32],
  [-0.39, 1.92, 1.48],
  [1.48, 1.83, 0.23],
  [1.12, 1.85, 2.91],
]
// Start in the clear aisle, with room to step backwards before hitting the door.
let home = [-1.37, 2.22, 3.12, 0.255, 0.025],
  pose = home.slice(),
  keys = {},
  stick = [0, 0],
  drag,
  fly,
  last = 0,
  buttons = [],
  touchId
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const locked = () => document.pointerLockElement === view
let slow = 0,
  low = false,
  fullRatio = 1,
  lastMove = -Infinity
let yaw = home[3],
  pitch = home[4],
  speed = 1,
  failed = false,
  velX = 0,
  velZ = 0
const modal = $('dialog')
function hint() {
  $('#tip').textContent = locked()
    ? 'WASD 行走 · 单击或 E 互动 · Esc 释放鼠标'
    : innerWidth < 760 || matchMedia('(pointer: coarse)').matches
      ? '滑动环顾 · 左下摇杆行走'
      : failed
        ? '按住鼠标拖动环顾 · WASD 行走 · E 互动'
        : '点击家具收藏 · 拖动环顾 · 空格漫游 · WASD 行走'
}
function aim(dx, dy, gain) {
  if (fly || modal.open) return
  yaw += dx * gain * speed
  pitch = clamp(pitch - dy * gain * speed, -1.535, 1.535)
}
function stop() {
  keys = {}
  stick = [0, 0]
  velX = velZ = 0
  drag = null
  touchId = null
  $('#pad i').style.transform = ''
}
function updateMotion(dt) {
  const pressed = (c) => (keys[c] ? 1 : 0)
  const dx = stick[0] + pressed('KeyD') - pressed('KeyA')
  const dz = stick[1] + pressed('KeyS') - pressed('KeyW')
  yaw += (pressed('ArrowRight') - pressed('ArrowLeft')) * dt * 2.2
  pitch = clamp(pitch + (pressed('ArrowUp') - pressed('ArrowDown')) * dt * 1.65, -1.535, 1.535)
  const k = 1 - Math.exp(-43 * dt)
  for (let j of [3, 4]) {
    let target = j === 3 ? yaw : pitch,
      diff = target - pose[j]
    if (diff) {
      pose[j] = Math.abs(diff) < 0.0002 ? target : pose[j] + diff * k
      dirty = true
    }
  }
  const c = Math.cos(pose[3]),
    s = Math.sin(pose[3]),
    v = 2.65 / Math.max(1, Math.hypot(dx, dz)),
    a = 1 - Math.exp(-21 * dt)
  velX += ((dx * c - dz * s) * v - velX) * a
  velZ += ((dz * c + dx * s) * v - velZ) * a
  if (Math.abs(velX) + Math.abs(velZ) < 0.004) {
    velX = velZ = 0
    return
  }
  const nx = clamp(pose[0] + velX * dt, -4.56, 4.51),
    nz = clamp(pose[2] + velZ * dt, -3.36, 3.57)
  if (free(nx, pose[2])) pose[0] = nx
  if (free(pose[0], nz)) pose[2] = nz
  dirty = true
}
function bindMouse(visit) {
  const release = () => {
    if (locked()) document.exitPointerLock()
  }
  function pick(x = 0, y = 0) {
    if (fly || modal.open) return
    const target = buttons.find((b) => !b.hidden && b.aimed)
    if (locked() && target) {
      release()
      target.click()
      return
    }
    const ray = new T.Raycaster()
    ray.setFromCamera({ x, y }, cam)
    const hit = ray.intersectObjects(scene.children, true).find((h) => h.object.userData.id != null)
    if (hit) {
      release()
      visit(hit.object.userData.id)
    }
  }
  function fallback() {
    failed = true
    hint()
  }
  function capture() {
    if (!view.requestPointerLock) return fallback()
    try {
      view.requestPointerLock()?.catch(fallback)
    } catch {
      fallback()
    }
  }
  document.addEventListener('pointerlockerror', fallback)
  document.addEventListener('pointerlockchange', () => {
    stop()
    if (locked()) failed = false
    main.classList.toggle('immersive', locked())
    hint()
    dirty = true
  })
  document.addEventListener('mousemove', (e) => {
    if (!locked()) return
    // Some browsers report a cursor warp when entering pointer lock.
    if (
      e.movementX === -e.clientX &&
      e.movementY === -e.clientY &&
      Math.hypot(e.movementX, e.movementY) > 50
    )
      return
    aim(e.movementX, e.movementY, 0.0036)
  })
  document.addEventListener('mousedown', (e) => {
    if (locked() && e.button === 0) pick()
  })
  view.onpointerdown = (e) => {
    if (locked() || drag || e.button !== 0) return
    if (fly) {
      fly = null
      yaw = pose[3]
      pitch = pose[4]
    }
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, dist: 0 }
    view.setPointerCapture(e.pointerId)
  }
  view.onpointermove = (e) => {
    if (!drag || locked() || drag.id !== e.pointerId) return
    let dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    drag.dist += Math.hypot(dx, dy)
    drag.x = e.clientX
    drag.y = e.clientY
    aim(dx, dy, e.pointerType === 'touch' ? 0.0075 : 0.0055)
  }
  view.onpointercancel = () => (drag = null)
  view.onpointerup = (e) => {
    if (locked() || !drag || drag.id !== e.pointerId) return
    let tap = drag.dist < 5
    drag = null
    if (!tap) return
    const rect = view.getBoundingClientRect()
    pick(((e.clientX - rect.left) / rect.width) * 2 - 1, 1 - ((e.clientY - rect.top) / rect.height) * 2)
  }
  window.onkeydown = (e) => {
    if (e.target.closest?.('input,select,textarea') || $('#palette').classList.contains('visible') || modal.open || e.ctrlKey || e.metaKey || e.altKey)
      return
    if (e.code === 'Space' && e.target.closest?.('button')) return
    if (!/^(Key[WASDE]|Arrow(Left|Up|Down|Right)|Space)$/.test(e.code)) return
    e.preventDefault()
    if (e.code === 'KeyE') {
      if (!e.repeat) pick()
      return
    }
    if (e.code === 'Space') {
      if (!locked() && !e.repeat) capture()
      return
    }
    if (fly) {
      fly = null
      yaw = pose[3]
      pitch = pose[4]
    }
    keys[e.code] = true
  }
  window.onkeyup = (e) => delete keys[e.code]
  window.onblur = stop
  new MutationObserver(() => {
    if (modal.open) {
      release()
      fly = null
      yaw = pose[3]
      pitch = pose[4]
      stop()
    }
  }).observe(modal, { attributes: true, attributeFilter: ['open'] })
  $('#sensitivity').onchange = (e) => {
    speed = +e.target.value
    e.target.blur()
  }
  hint()
}
// Share draw calls for repeated static geometry, retaining per-station picking.
function batchRoom() {
  const skip = new Set([...frames, screen, roller, earth, record, shade])
  const groups = new Map()
  for (const m of scene.children) {
    if (!m.isMesh || m.material.transparent || skip.has(m)) continue
    const key = [m.geometry.id, m.material.id, m.userData.id, m.castShadow].join('/')
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(m)
  }
  for (const ms of groups.values()) {
    if (ms.length < 3) continue
    const m = ms[0],
      batch = new T.InstancedMesh(m.geometry, m.material, ms.length)
    batch.userData.id = m.userData.id
    batch.castShadow = m.castShadow
    batch.receiveShadow = true
    ms.forEach((child, j) => {
      child.updateMatrix()
      batch.setMatrixAt(j, child.matrix)
      child.userData.batch = batch
      child.userData.index = j
      scene.remove(child)
    })
    scene.add(batch)
  }
}
function slideBook(m, z) {
  m.position.z = z
  let b = m.userData.batch
  if (b) {
    m.updateMatrix()
    b.setMatrixAt(m.userData.index, m.matrix)
    b.instanceMatrix.needsUpdate = true
    b.boundingSphere = null
  }
}

function resize() {
  if (!r) return
  let w = main.clientWidth,
    h = main.clientHeight
  hint()
  fullRatio = Math.min(devicePixelRatio, 1.25, Math.sqrt(1850000 / (w * h)))
  low = false
  r.setPixelRatio(fullRatio)
  cam.aspect = w / h
  cam.fov = clamp((2 * Math.atan(0.92 / cam.aspect) * 180) / Math.PI, 55, 150)
  cam.updateProjectionMatrix()
  r.setSize(w, h, false)
  dirty = true
}
function look(dest, point) {
  let dx = point[0] - dest[0],
    dz = point[2] - dest[2],
    a = Math.atan2(dx, -dz)
  return [...dest, a, Math.atan2(point[1] - dest[1], Math.hypot(dx, dz))]
}
function glide(to, done) {
  let a = to[3] - pose[3]
  to[3] = pose[3] + Math.atan2(Math.sin(a), Math.cos(a))
  stop()
  const instant = matchMedia('(prefers-reduced-motion: reduce)').matches
  fly = { from: pose.slice(), to, time: performance.now() - (instant ? 800 : 0), done }
}
export function focus(i, done) {
  if (!r) {
    done()
    return
  }
  if (i === 2) open = 1
  let dest = stops[i].slice()
  if (i === 2) dest = [1.43, 1.85, -1.82]
  let point = targets[i].slice()
  point[1] = [1.85, 1.38, 2.67, 1.68, 2.35, 1.25][i]
  glide(look(dest, point), done)
}
function free(x, z) {
  return (
    ![
      [-4.99, -0.61, -4, -2.75],
      [1.78, 5, -2.32, -0.58],
      [1.49, 4.98, 0.69, 2.5],
      [2.44, 3.84, 2.2, 3.57],
      [-4.98, -2.81, -1.68, 1.48],
      [-4.95, -1.87, 2.55, 4],
      [3.75, 5, 2.68, 4],
    ].some(([a, b, c, d]) => x > a && x < b && z > c && z < d) && Math.hypot(x + 0.47, z + 0.61) > 0.92
  )
}
function frame(now) {
  requestAnimationFrame(frame)
  let dt = Math.min(0.067, (now - last) / 1000)
  last = now
  if (fly) {
    let t = clamp((now - fly.time) / 760, 0, 1),
      s = t * t * (3 - 2 * t)
    pose = fly.from.map((v, i) => v + (fly.to[i] - v) * s)
    yaw = pose[3]
    pitch = pose[4]
    dirty = true
    if (t >= 1) {
      let f = fly
      fly = null
      f.done?.()
    }
  } else if (!$('dialog').open) {
    updateMotion(dt)
  }
  if (play && now - (frame.tick || 0) > 110 && record.position.clone().project(cam).z < 1) {
    frame.tick = now
    angle = now * 0.002
    shade.position.set(-1.59 + 0.09 * Math.cos(angle), 1.47, -3.4 + 0.09 * Math.sin(angle))
    record.rotation.y = angle
    dirty = true
  }
  if (open > 0) {
    open = Math.max(0, open - dt * 1.65)
    screen.scale.y = 1.74 * (1 - open)
    screen.position.y = 3.63 - screen.scale.y / 2
    roller.position.y = 3.63 - screen.scale.y
    dirty = true
  }
  if (earth.rotation.y !== globeTarget) {
    let t = clamp((now - turnTime) / 420, 0, 1)
    earth.rotation.y = t >= 1 ? globeTarget : turnFrom + (globeTarget - turnFrom) * t
    dirty = true
  }
  if (modal.open !== frame.modal) {
    frame.modal = modal.open
    dirty = true
  }
  // Reduce fill cost during motion only on slow displays. Restore detail at rest.
  const moving =
    !!fly ||
    Math.abs(pose[3] - yaw) + Math.abs(pose[4] - pitch) > 0.0003 ||
    Math.abs(velX) + Math.abs(velZ) > 0.01 ||
    keys.ArrowLeft ||
    keys.ArrowRight ||
    keys.ArrowUp ||
    keys.ArrowDown
  if (moving) {
    lastMove = now
    slow = dt > 0.029 ? Math.min(5, slow + 1) : Math.max(0, slow - 0.4)
    if (!low && slow >= 3) {
      low = true
      r.setPixelRatio(fullRatio * 0.68)
      dirty = true
    }
  } else if (low && now - lastMove > 350) {
    r.setPixelRatio(fullRatio)
    low = false
    slow = 0
    dirty = true
  }
  if (!dirty) return
  dirty = false
  cam.position.set(...pose.slice(0, 3))
  cam.rotation.set(pose[4], -pose[3], 0, 'YXZ')
  cam.updateMatrixWorld()
  let taken = [],
    width = main.clientWidth,
    height = main.clientHeight
  if (!modal.open)
    buttons.forEach((b, i) => {
      let p = new T.Vector3(...targets[i]).project(cam),
        x = ((p.x + 1) * width) / 2,
        y = ((1 - p.y) * height) / 2
      b.hidden =
        p.z > 1 ||
        p.z < 0 ||
        x < 22 ||
        x > width - 22 ||
        y < 25 ||
        y > height - 50 ||
        taken.some(([a, c]) => Math.hypot(x - a, y - c) < 43)
      if (!b.hidden) {
        b.aimed = Math.hypot(x - width / 2, y - height / 2) < 31
        b.classList.toggle('aimed', b.aimed && locked())
        b.style.left = x + 'px'
        b.style.top = y + 'px'
        taken.push([x, y])
      }
    })
  r.render(scene, cam)
}
export function init(visit) {
  try {
    r = new T.WebGLRenderer({ canvas: view, antialias: true })
    r.setPixelRatio(Math.min(devicePixelRatio, 1.25, Math.sqrt(1850000 / (innerWidth * innerHeight))))
    r.shadowMap.enabled = true
    r.shadowMap.type = T.PCFSoftShadowMap
    r.shadowMap.autoUpdate = false
    r.shadowMap.needsUpdate = true
    build()
    batchRoom()
    resize()
  } catch (e) {
    console.error(e)
    r = null
    $('#tip').textContent = '3D 未启用，仍可用下方菜单打开收藏'
    return
  }
  buttons = names.slice(0, 4).map((s, i) => {
    let b = document.createElement('button')
    b.append(document.createElement('i'))
    b.ariaLabel = s
    b.onclick = () => visit(i)
    $('#pins').append(b)
    return b
  })
  window.onresize = resize
  $('#home').onclick = () => glide(home.slice())
  bindMouse(visit)
  let pad = $('#pad')
  function move(e) {
    if (e.pointerId !== touchId) return
    let b = pad.getBoundingClientRect(),
      x = e.clientX - b.left - b.width / 2,
      y = e.clientY - b.top - b.height / 2,
      v = Math.max(30, Math.hypot(x, y))
    stick = [x / v, y / v]
    $('#pad i').style.transform = 'translate(' + stick[0] * 30 + 'px,' + stick[1] * 30 + 'px)'
  }
  function resetPad() {
    stick = [0, 0]
    touchId = null
    $('#pad i').style.transform = ''
  }
  pad.onpointerdown = (e) => {
    if (modal.open || touchId != null || e.button !== 0) return
    e.preventDefault()
    fly = null
    yaw = pose[3]
    pitch = pose[4]
    touchId = e.pointerId
    pad.setPointerCapture(touchId)
    move(e)
  }
  pad.onpointermove = move
  pad.onpointerup = pad.onpointercancel = pad.onlostpointercapture = resetPad
  requestAnimationFrame(frame)
}
export function playing(v) {
  play = v
}
export function rotateGlobe(lon) {
  turnTime = performance.now()
  turnFrom = earth?.rotation.y || 0
  globeTarget = ((lon - 90) * Math.PI) / 180
}
export function pull(n) {
  if (books[extract]) books[extract].forEach((m) => slideBook(m, m.userData.base))
  extract = n < 0 ? -1 : (37 + n * 11) % books.length
  if (books[extract]) books[extract].forEach((m) => (m.position.z += 0.306))
  dirty = true
}
function replace(m, data) {
  if (!m || m.last === data) return
  m.last = data
  const material = m.material
  if (!data) {
    if (material.map !== m.userData.default) material.map.dispose()
    material.map = m.userData.default
    dirty = true
    return
  }
  m.pending = new Promise((resolve) => {
    new T.TextureLoader().load(
      data,
      (t) => {
        resolve()
        if (m.last !== data) {
          t.dispose()
          return
        }
        t.colorSpace = T.SRGBColorSpace
        if (m === screen) {
          let c = document.createElement('canvas')
          c.width = 1200
          c.height = 735
          let g = c.getContext('2d'),
            im = t.image,
            s = Math.min(1200 / im.width, 735 / im.height)
          g.fillStyle = '#221c19'
          g.fillRect(0, 0, 1200, 735)
          g.drawImage(
            im,
            (1200 - im.width * s) / 2,
            (735 - im.height * s) / 2,
            im.width * s,
            im.height * s,
          )
          t.dispose()
          t = texture(c)
        } else {
          let a = t.image.width / t.image.height / (m.scale.x / m.scale.y)
          t.repeat.set(Math.min(1, 1 / a), Math.min(1, a))
          t.offset.set((1 - t.repeat.x) / 2, (1 - t.repeat.y) / 2)
        }
        if (material.map !== m.userData.default) material.map.dispose()
        material.map = t
        dirty = true
      },
      undefined,
      () => resolve(),
    )
  })
}
export function project(data) {
  if (!screen) return
  screen.userData.default ??= movie.map
  replace(screen, data)
  open = 1
}
export function hang(list) {
  frames.forEach((m, i) => replace(m, list[i]?.photo))
}

export function paint([wall, woodwork, sofa, rugColor]) {
  if (!walls) return
  function tint(key, base, chosen) {
    const src = new T.Color(base),
      dest = new T.Color(chosen)
    mat(key).color.setRGB(dest.r / src.r, dest.g / src.g, dest.b / src.b)
  }
  tint(walls, '#e6c7a7', wall)
  for (let key of [dark, walnut, oak, ...boards]) tint(key, '#70412a', woodwork)
  upholstery.color.set(sofa)
  mat(0x787052).color.set(sofa).lerp(new T.Color('#e9d6ac'), 0.14)
  tint(carpet, '#752f26', rugColor)
  dirty = true
}
const pending = new Set()
export function reveal() {
  for (const b of pending) {
    b.classList.add('pulse')
    b.onanimationend = () => b.classList.remove('pulse')
  }
  pending.clear()
}

export function progress(counts, changed = false) {
  $('#progress').textContent = '已点亮 ' + counts.slice(0, 4).filter(Boolean).length + ' / 4'
  buttons.forEach((b, i) => {
    const lit = counts[i] > 0
    if (changed && lit && !b.classList.contains('lit')) pending.add(b)
    if (!lit) pending.delete(b)
    b.classList.toggle('lit', lit)
    b.ariaLabel = names[i] + (lit ? ' · 已点亮 ' + counts[i] + ' 件' : ' · 待收藏')
  })
  counts.forEach((count, i) => $('nav').children[i]?.classList.toggle('lit', count > 0))
  if (!modal.open) reveal()
  dirty = true
}

export async function capture(key, options) {
  if (!r) throw Error('截图需要 WebGL 2')
  await furnished
  await Promise.all([...frames, screen].flatMap((m) => [m.pending, m.sampleReady]))
  return snapshot(r, scene, key, options)
}
