import { core, selectYear } from '../../shared/schema.js'
import { compose, photograph, tiles, slots, palettes, styles } from './art.js'

const size = 1200
export async function annual(items, year, capture) {
  if (!/^\d{4}$/.test(String(year))) throw Error('年份需要四位数字')
  return compose(items, year, await photograph(capture, 496), 496)
}

function save(grid, year, n) {
  let out = grid
  if (n !== undefined) {
    out = document.createElement('canvas')
    out.width = out.height = size
    out.getContext('2d').drawImage(grid, -(n % 3) * size, -Math.floor(n / 3) * size)
  }
  const name = n === undefined ? '九图' : tiles[n]
  out.toBlob((blob) => {
    if (!blob) return alert('PNG 编码失败')
    const a = document.createElement('a')
    a.download = 'My-Taste-Space-' + year + '-' + name + '.png'
    a.href = URL.createObjectURL(blob)
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
  }, 'image/png')
}

// Only numeric image statistics are passed to the optional on-device model.
async function describe(entry) {
  if (!entry.image) return null
  const img = new Image()
  img.src = entry.image
  try {
    await img.decode()
  } catch {
    return null
  }
  const g = document.createElement('canvas').getContext('2d')
  g.drawImage(img, 0, 0, 1, 1)
  return [...g.getImageData(0, 0, 1, 1).data.slice(0, 3), Math.round((100 * img.width) / img.height)]
}
async function curate(groups) {
  const stats = await Promise.all(groups.map((group) => Promise.all(group.map(describe))))
  const picks = groups.map((group, i) =>
    group
      .map((_, j) => j)
      .sort((a, b) => Number(!!stats[i][b]) - Number(!!stats[i][a]))
      .slice(0, 6),
  )
  const colors = stats.flat().filter(Boolean)
  const warm = colors.reduce((s, c) => s + c[0] - c[2], 0)
  const light = colors.reduce((s, c) => s + c[0] + c[1] + c[2], 0)
  const fallback = {
    style: Math.max(...groups.map((g) => g.length)) < 3 ? 0 : 1,
    palette: light > colors.length * 590 ? 2 : warm > 0 ? 0 : 1,
    picks,
  }
  let session
  try {
    const lm = globalThis.LanguageModel
    if (!lm || (await lm.availability()) !== 'available') return fallback
    session = await lm.create()
    const result = JSON.parse(
      await session.prompt(
        'Art direct four posters. Input per group: [R,G,B,aspect percent] or null for text. Choose complementary palette 0 earthy,1 muted,2 pastel and style 0 hero,1 collage,2 circular reel,3 layered photographs,4 fireworks,5 stacked cards,6 calendar journal. Order up to 6 distinct zero-based indices per group, hero first. Return JSON only {"style":0,"palette":0,"picks":[[],[],[],[]]}. ' +
          JSON.stringify(stats),
      ),
    )
    if (
      !styles[result.style] ||
      !palettes[result.palette] ||
      !Number.isInteger(result.style) ||
      !Number.isInteger(result.palette)
    )
      return fallback
    const valid = groups.every((group, i) => {
      const a = result.picks[i]
      return (
        Array.isArray(a) &&
        a.length === Math.min(group.length, 6) &&
        new Set(a).size === a.length &&
        a.every((j) => Number.isInteger(j) && group[j])
      )
    })
    return valid ? { ...result, ai: true } : fallback
  } catch {
    return fallback
  } finally {
    session?.destroy?.()
  }
}

export function renderAnnual({ panel, items, capture, node, btn, error, store, openLetterExport }) {
  const root = node('div', '', panel, 'recap')
  const left = node('div', '', root, 'recap-left')
  const preview = node('div', '', left, 'recap-preview')
  const status = node('small', '', left)
  status.setAttribute('role', 'status')
  const downloads = node('div', '', left, 'recap-actions')
  const controls = node('div', '', root, 'recap-controls')
  const top = node('div', '', controls, 'recap-actions')
  const year = node('select', '', top)
  btn('文本导出与分析  ↗', () => openLetterExport(year.value), controls, 'letter-link')
  year.setAttribute('aria-label', '年度')
  btn('生成九图', () => refresh(true), top, 'solid')
  const demo = btn(
    '看示例',
    () => {
      example = !example
      reset()
    },
    top,
  )
  let example = false,
    style = 3,
    palette = 0,
    picks = {},
    revision = 0,
    shots,
    grid,
    focus = 4,
    topic = 0
  function years() {
    const current = year.value
    const values = new Set([
      String(new Date().getFullYear()),
      ...items.filter((v) => core.includes(v.module)).map((v) => v.date.slice(0, 4)),
    ])
    if (current) values.add(current)
    year.replaceChildren()
    for (const value of [...values].sort().reverse()) node('option', value, year)
    if (current) year.value = current
  }
  years()
  const demoTitles = [
    ['窗边的一页', '山间来信', '纸上花园', '海边的书店', '小城散记', '湖畔'],
    ['山野的黄昏', '晚风放映室', '小镇来客', '午后列车', '窗外的雨', '春日'],
    ['Bossa Antigua', '夏日回声', '微光', '缓慢的海', '午后小调', '晚安'],
    ['京都', '杭州', '泉州', '大理', '厦门', '苏州'],
  ]
  const demoDates = [
    ['12-03', '09-20', '08-13', '07-18', '04-20', '01-12'],
    ['11-05', '09-18', '07-18', '07-17', '05-01', '03-06'],
    ['12-22', '10-01', '07-19', '07-18', '07-16', '02-14'],
    ['10-04', '08-29', '07-18', '05-06', '04-15', '03-20'],
  ]
  function groups() {
    const rows = selectYear(items, year.value)
    return core.map((key, i) =>
      example
        ? Array.from({ length: 6 }, (_, j) => ({
            id: key + j,
            title: demoTitles[i][j],
            date: year.value + '-' + demoDates[i][j],
            tags: [['夏天', '山野', '午后', '海边', '城市'][(i + j) % 5]],
            image: window.sampleArt[(2 * i + j) % window.sampleArt.length],
            module: key,
          }))
        : rows.filter((v) => v.module === key),
    )
  }
  function choices(label, values, choose) {
    node('h3', label, controls)
    const bar = node('div', '', controls, 'recap-actions')
    const buttons = values.map((name, i) => btn(name, () => choose(i), bar))
    return (active) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === active))
  }
  const markStyle = choices('海报版式', styles, (i) => {
    style = i
    refresh()
  })
  controls.lastChild.classList.add('recap-styles')
  const markPalette = choices(
    '纸张配色',
    palettes.map((p) => p[0]),
    (i) => {
      palette = i
      refresh()
    },
  )
  Array.from(controls.lastChild.children).forEach((button, i) => {
    const swatches = node('span', '', button, 'recap-dots')
    for (const color of palettes[i].slice(1, 5)) node('i', '', swatches).style.background = color
  })
  const curateButton = btn(
    '本机 AI 配图',
    async () => {
      const token = revision
      curateButton.disabled = true
      const g = groups().map((a) => a.slice(0, 12))
      const result = await curate(g)
      curateButton.disabled = false
      if (token !== revision) return
      style = result.style
      palette = result.palette
      picks = Object.fromEntries(core.map((k, i) => [k, result.picks[i].map((j) => g[i][j].id)]))
      select()
      refresh()
      hint.textContent = result.ai
        ? '本机 AI 已编排，可继续手动修改。'
        : '本机 AI 不可用，已按图片数量与色彩排版。'
    },
    controls,
  )
  const hint = node('small', '每类取最近 12 件参与配图，仅在本机处理。', controls)
  const markTopic = choices(
    '代表素材',
    slots.map((n) => tiles[n]),
    (i) => {
      topic = i
      select()
    },
  )
  const list = node('div', '', controls, 'recap-list')
  function select() {
    markTopic(topic)
    list.replaceChildren()
    const group = groups()[topic],
      key = core[topic]
    if (!group.length) {
      node('small', '本年度暂无此类收藏', list)
      return
    }
    const ids = picks[key]
    const active = ids?.length ? ids : group.slice(0, 6).map((v) => v.id)
    btn(
      '恢复最近六件',
      () => {
        delete picks[key]
        select()
        refresh()
      },
      list,
    )
    node('small', '按点选顺序排列，首张为主图。', list)
    for (const item of group) {
      const index = active.indexOf(item.id)
      const row = node('div', '', list, 'recap-item')
      const b = btn(
        (index < 0 ? '＋' : index + 1) + '  ' + item.title,
        () => {
          picks[key] = index < 0 ? [...active, item.id] : active.filter((id) => id !== item.id)
          select()
          refresh()
        },
        row,
      )
      if (index !== 0) {
        btn(
          '设为主图',
          () => {
            picks[key] = [item.id, ...active.filter((id) => id !== item.id)].slice(0, 6)
            select()
            refresh()
          },
          row,
        )
      }
      b.disabled = index < 0 ? active.length >= 6 : active.length === 1
      b.setAttribute('aria-pressed', index >= 0)
      if (item.image) {
        const img = node('img', '', b)
        img.src = item.image
        img.alt = ''
        img.loading = 'lazy'
        b.prepend(img)
      }
    }
  }
  node('h3', '全景配文', controls)
  const summary = node('input', '', controls)
  summary.maxLength = 22
  summary.placeholder = '留空显示本年四类收藏总数'
  summary.setAttribute('aria-label', '全景配文')
  summary.oninput = () => refresh()
  node('small', '海报按年份筛选。全景和特写取自当前房间，可能出现其他年份的照片。', controls)
  const full = btn('下载 PNG', () => save(grid, year.value), downloads, 'solid')
  const single = btn('', () => save(grid, year.value, focus), downloads)
  function target(n) {
    focus = n
    single.textContent = '下载' + tiles[n] + ' · 1200 px'
  }
  target(4)
  function reset() {
    picks = {}
    summary.value = ''
    demo.textContent = example ? '回到收藏' : '看示例'
    select()
    refresh()
  }
  year.onchange = reset
  async function refresh(retake = false) {
    const token = ++revision
    markStyle(style)
    markPalette(palette)
    full.disabled = single.disabled = true
    error('')
    status.textContent = retake || !shots ? '正在拍摄当前房间…' : '正在排版…'
    try {
      if (retake || !shots) shots = photograph(capture, size)
      const frames = await shots
      if (token !== revision) return
      const next = await compose(groups().flat(), year.value, frames, size, {
        style,
        palette,
        picks,
        summary: summary.value.trim(),
      })
      if (token !== revision) return
      grid = next
      grid.className = 'grid'
      grid.setAttribute('aria-label', '年度九图预览')
      preview.replaceChildren(grid)
      tiles.forEach((name, n) => {
        const hit = btn('', () => target(n), preview)
        hit.setAttribute('aria-label', '选择' + name)
        hit.title = name
      })
      status.textContent = (example ? '示例素材 · ' : '') + '整图 3600 × 3600  /  点选任意一格可单独下载'
      full.disabled = single.disabled = false
    } catch (e) {
      if (token === revision) {
        shots = null
        status.textContent = '请重新生成'
        error(e.message)
      }
    }
  }
  async function changed() {
    items = await store.list()
    if (!example) {
      const valid = new Set(selectYear(items, year.value).map((v) => v.id))
      for (const key of Object.keys(picks)) {
        picks[key] = picks[key].filter((id) => valid.has(id))
        if (!picks[key].length) delete picks[key]
      }
    }
    years()
    select()
    refresh(true)
  }
  window.addEventListener('taste:change', changed)
  window.addEventListener('taste:room', changed)
  select()
  refresh()
  return () => {
    revision++
    window.removeEventListener('taste:change', changed)
    window.removeEventListener('taste:room', changed)
    preview.replaceChildren()
    grid = shots = null
  }
}
