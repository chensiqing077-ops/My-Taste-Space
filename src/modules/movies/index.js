export default {
  id: 'movies',
  label: '电影',
  station: '放映机',
  title: '电影名',
  note: '观影笔记',
  file: '电影海报',
  render({ entry, room, img, node, panel }) {
    room.project(entry.image)
    const div = node('figure', '', panel, 'film')
    img(entry.image, div)
    if (entry.note) node('figcaption', entry.note, div)
  },
}
