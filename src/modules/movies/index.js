const demos = [
  ['黄昏的窗','Windows at Dusk','林青',2019,'灯一盏盏亮起来，我在每一扇窗里都看见一个故事。'],
  ['水的那一边','By the Water','陈屿',2021,'小船慢慢驶出画面的时候，影院里只剩下风声。'],
  ['回家的长路','The Long Way Home','方远',2016,'散场后，我也决定绕远路回家。'],
  ['清晨的咖啡馆','Morning at the Café','苏禾',2018,'最喜欢开门前的五分钟。'],
  ['集市日','Market Day','夏沐',2022,'记住了那一筐橘子，和两个人短暂的对视。'],
  ['再来一杯','One More Coffee','叶舟',2015,'所有的告别都藏在最后一杯咖啡里。'],
  ['未寄出的信','Air Mail','周南',2014,'看到邮筒那一幕，我想起抽屉里的旧信。'],
  ['雏菊','Little Daisies','许知',2020,'喜欢片尾那束白花。'],
  ['休息一刻','Coffee Break','丁遥',2017,'一杯咖啡的时间，刚好够重逢。'],
]
export default {
  id:'movies', label:'电影', station:'放映机', title:'电影名',
  view: MOVIE_VIEW,
  records(rows) {
    return rows.map(v => ({
      id:v.id, title:v.title, original:v.original, director:v.director, year:v.year,
      note:v.text, date:v.date, poster:v.photo,
    }))
  },
  examples(art) {
    return demos.map(([title,original,director,year,note],i) => {
      const background = art[[7,6,5,3,4,8,1,2,0][i]]
      return {demo:true, id:'example-'+i, title, original, director, year, note, background, poster:background}
    })
  },
  fields(movie) {
    return { original:movie.original, director:movie.director, year:movie.year,
      text:movie.note, photo:movie.poster }
  },
}
