import { cities } from './cities.js'
import { globe } from './globe.js'
export default {
  id: 'travel',
  label: '旅行',
  station: '地球仪',
  title: '城市',
  note: '那次旅行里，你还记得什么？',
  file: '旅行照片（选填）',
  fields({ form, title, node, field }) {
    const dl = node('datalist', '', form)
    dl.id = 'cities'
    Object.keys(cities).forEach((v) => node('option', v, dl))
    title.setAttribute('list', 'cities')
    node('small', '选择城市自动定位，也可以手动填写经纬度。', form)
    let row = node('div', '', form, 'row'),
      lat = field(row, '纬度 −90 至 90', 'input', 'number'),
      lon = field(row, '经度 −180 至 180', 'input', 'number')
    lat.step = lon.step = 'any'
    lat.required = lon.required = true
    title.oninput = () => {
      let c = cities[title.value.trim().replace(/市$/, '')] || ['', '']
      lat.value = c[0]
      lon.value = c[1]
    }
    return () => ({ location: { lat: lat.valueAsNumber, lon: lon.valueAsNumber } })
  },
  render({ entry, node, panel, img, btn }) {
    const { lat, lon } = entry.location
    const c = node('canvas', '', panel, 'earth')
    const locate = () => globe(c, lat, lon, true)
    locate()
    node('p', '拖动地球旋转 · ' + lat.toFixed(2) + '°, ' + lon.toFixed(2) + '°', panel, 'muted')
    btn('定位城市', locate)
    if (entry.image) img(entry.image)
    node('p', entry.note)
  },
}
