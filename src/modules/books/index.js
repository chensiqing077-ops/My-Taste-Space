const demos = [
  ['风从海上来','林青','傍晚的帆船，像一封寄到夏天的信。'],
  ['橘子与夏天','夏沐','喜欢那个清晨，市场刚开门，空气里都是柑橘的香气。'],
  ['迟来的信','苏禾','夹在书页里的那封信，终于到了收信人手中。'],
  ['花的名字','许知','她把经过的每一个春天，都记在了随身的本子里。'],
  ['沿途','方远','我也想骑车走到那棵树下。'],
  ['夜灯','丁遥','独自回家的路上，抬头看见一扇扇亮着的窗。'],
  ['咖啡时间','叶舟','读完最后一页，咖啡已经凉了。'],
  ['窗边的座位','周南','书店的窗台上睡着一只猫。'],
]
// Compose portrait jackets from the room's licensed illustrations at display time.
// Generated samples are never stored until the user explicitly saves a copy.
const jackets = new Map()
async function jacket([title,author], i, src) {
  if (jackets.has(i)) return jackets.get(i)
  const image = new Image()
  image.src = src
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = 400
  canvas.height = 600
  const g = canvas.getContext('2d')
  const color = ['#1f444b','#bb522e','#ebd8b4','#2c4139','#ddd1b3','#60313b','#214e60','#885431'][i]
  const ink = [2,4].includes(i) ? '#3c2720' : '#fff3d6'
  g.fillStyle = color
  g.fillRect(0,0,400,600)
  g.strokeStyle = ink + '77'
  g.strokeRect(16,16,368,568)
  g.textAlign = 'center'
  g.fillStyle = ink
  g.font = 'italic 19px Georgia'
  g.fillText('My Taste Space   /   0' + (i+1),200,60)
  g.font = '52px SimSun, serif'
  g.fillText(title.split('').join(' '),200,154,335)
  g.save()
  g.beginPath()
  if (i%2) g.arc(200,336,132,0,Math.PI*2)
  else g.rect(31,209,338,252)
  g.clip()
  const scale = Math.max(345/image.width,280/image.height) * 1.18
  const w = image.width*scale, h = image.height*scale
  g.drawImage(image,200-w/2,345-h/2,w,h)
  g.restore()
  g.font = '24px SimSun, serif'
  g.fillText(author.split('').join('  '),200,538)
  const cover = canvas.toDataURL('image/jpeg',.94)
  jackets.set(i,cover)
  return cover
}

export default {
  id:'books', label:'阅读', station:'书架', title:'书名',
  view: BOOK_VIEW,
  records(rows) {
    return rows.map(v => ({
      id:v.id, title:v.title, author:v.author || '', notes:v.text, date:v.date,
      coverUrl:v.photo || '', year:0, isbn:'', synopsis:'', mult:1,
    }))
  },
  examples(art) {
    return Promise.all(demos.map(async ([title,author,notes],i) => ({
      demo:true, id:'example-'+i, title, author, notes, year:0, isbn:'', synopsis:'', mult:1,
      coverUrl:await jacket([title,author],i,art[[6,4,1,2,5,7,0,3][i]]),
    })))
  },
  fields(book) {
    return { author:book.author, text:book.notes, photo:book.coverUrl || null }
  },
}
