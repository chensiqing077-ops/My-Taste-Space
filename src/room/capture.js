import * as T from 'three'
// These cameras are independent of the player's current orientation.
export const views = {
  room: [[-2.02, 2.34, 3.72], [0.9, 1.64, -2.3], 85],
  books: [[-2.95, 1.98, 0.22], [-3.5, 1.89, -3.46], 63],
  music: [[-1.09, 2.17, -1.71], [-1.5, 1.18, -3.36], 57],
  movies: [[2.51, 2.32, 1.37], [3.4, 2.6, -2.54], 49],
  travel: [[0.52, 2.19, 0.87], [-0.47, 1.67, -0.61], 53],
  projector: [[2.82, 3.26, -1.53], [3.53, 3.85, -0.64], 49],
}
export function snapshot(
  renderer,
  scene,
  key,
  { width = 960, height = key === 'room' ? 600 : width } = {},
) {
  if (!Object.hasOwn(views, key)) throw Error('未知截图机位 ' + key)
  for (let n of [width, height])
    if (!Number.isInteger(n) || n < 128 || n > 2048) throw Error('截图边长须为 128 至 2048 像素')
  const [from, at, fov] = views[key]
  const aspect = width / height
  const camera = new T.PerspectiveCamera(
    key === 'room' ? (2 * Math.atan(1.35 / aspect) * 180) / Math.PI : fov,
    aspect,
    0.035,
    40,
  )
  camera.position.set(...from)
  camera.lookAt(...at)
  const target = new T.WebGLRenderTarget(width, height)
  target.texture.colorSpace = T.SRGBColorSpace
  const previous = renderer.getRenderTarget(),
    buf = new Uint8Array(width * height * 4)
  try {
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.readRenderTargetPixels(target, 0, 0, width, height, buf)
  } finally {
    renderer.setRenderTarget(previous)
    target.dispose()
  }
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d'),
    im = ctx.createImageData(width, height),
    stride = width * 4
  for (let y = 0; y < height; y++)
    im.data.set(buf.subarray(y * stride, (y + 1) * stride), (height - 1 - y) * stride)
  ctx.putImageData(im, 0, 0)
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(Error('PNG 编码失败'))), 'image/png'),
  )
}
