// Poly Haven CC0 models, pre-baked to GLB with 512px WebP textures (glb/).
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const NAMES = [
  'ArmChair_01',
  'gallinera_chair',
  'throw_pillows_01',
  'ceramic_vase_03',
  'potted_plant_04',
  'vintage_wooden_drawer_01',
  'side_table_01',
]
const cache = {}

export async function loadModels(onProgress) {
  const loader = new GLTFLoader()
  let done = 0
  await Promise.all(
    NAMES.map((n) =>
      loader
        .loadAsync(window.models[n])
        .then((g) => {
          cache[n] = g.scene
          g.scene.traverse((o) => {
            if (o.isMesh) {
              o.castShadow = true
              o.receiveShadow = true
            }
          })
          onProgress && onProgress(++done / NAMES.length)
        })
        .catch((e) => {
          console.warn('model failed', n, e)
          onProgress && onProgress(++done / NAMES.length)
        }),
    ),
  )
}

// clone a model into parent; returns the clone (or an empty group if it failed)
export function place(name, parent, { x = 0, y = 0, z = 0, ry = 0, s = 1, tint, paint, sit } = {}) {
  const src = cache[name]
  const o = src ? src.clone(true) : new THREE.Group()
  if (tint) {
    o.traverse((m) => {
      if (!m.isMesh) return
      m.material = m.material.clone()
      const t = typeof tint === 'function' ? tint(m) : tint
      if (t) m.material.color.multiply(new THREE.Color(t))
    })
  }
  if (paint) {
    // repaint: drop the colour map, keep normal/roughness detail
    o.traverse((m) => {
      if (!m.isMesh) return
      const c = typeof paint === 'function' ? paint(m) : paint
      if (!c) return
      m.material = m.material.clone()
      m.material.map = null
      m.material.color.set(c)
      m.material.needsUpdate = true
    })
  }
  o.scale.setScalar(s)
  o.rotation.y = ry
  o.position.set(x, y, z)
  if (sit) {
    // drop it so its lowest point sits at y
    o.updateWorldMatrix(true, true)
    const b = new THREE.Box3().setFromObject(o)
    o.position.y += y - b.min.y
  }
  parent.add(o)
  return o
}

export function boxOf(o) {
  o.updateWorldMatrix(true, true)
  return new THREE.Box3().setFromObject(o)
}
export function topOf(o) {
  return boxOf(o).max.y
}
