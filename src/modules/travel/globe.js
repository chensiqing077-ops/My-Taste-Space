import { atlas } from '../../room/textures.js'
import { rotateGlobe } from '../../room/scene.js'
export function globe(c, lat = 25, lon = 110, pin = false) {
  const g = c.getContext('2d'),
    data = atlas.getContext('2d').getImageData(0, 0, 1536, 768).data,
    rad = Math.PI / 180
  let x = lon,
    y = lat,
    drag
  c.width = c.height = 320
  function paint() {
    let img = g.createImageData(320, 320),
      out = img.data,
      a = y * rad,
      ca = Math.cos(a),
      sa = Math.sin(a)
    for (let j = 0; j < 320; j++)
      for (let i = 0; i < 320; i++) {
        let X = (i - 160) / 155,
          Y = (160 - j) / 155,
          n = 1 - X * X - Y * Y
        if (n < 0) continue
        let Z = Math.sqrt(n),
          u = (Math.atan2(X, Z * ca - Y * sa) / rad + x + 540) % 360,
          v = Math.asin(Math.min(1, Y * ca + Z * sa)) / rad
        let k =
            4 *
            (Math.min(767, Math.floor(((90 - v) * 768) / 180)) * 1536 + Math.floor((u * 1536) / 360)),
          p = 4 * (j * 320 + i),
          l = 0.55 + 0.52 * Z + 0.16 * (Y - X)
        for (let m = 0; m < 3; m++) out[p + m] = data[k + m] * l
        out[p + 3] = 255
      }
    g.putImageData(img, 0, 0)
    if (pin) {
      let b = lat * rad,
        d = (lon - x) * rad,
        h = Math.cos(b) * Math.cos(d)
      if (h * ca + Math.sin(b) * sa > 0) {
        g.beginPath()
        g.arc(160 + 155 * Math.cos(b) * Math.sin(d), 160 - 155 * (Math.sin(b) * ca - h * sa), 6, 0, 7)
        g.fillStyle = '#a12415'
        g.fill()
        g.strokeStyle = 'white'
        g.lineWidth = 2
        g.stroke()
      }
    }
    rotateGlobe(x)
  }
  c.onpointerdown = (e) => {
    drag = [e.clientX, e.clientY, x, y]
    c.setPointerCapture(e.pointerId)
  }
  c.onpointermove = (e) => {
    if (!drag) return
    x = (drag[2] - (e.clientX - drag[0]) * 0.66) % 360
    y = Math.max(-89, Math.min(89, drag[3] + (e.clientY - drag[1]) * 0.6))
    paint()
  }
  c.onpointerup = c.onpointercancel = () => (drag = null)
  paint()
}
