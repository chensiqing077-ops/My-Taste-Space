export default {
  id: 'books',
  label: '阅读',
  station: '书架',
  title: '书名',
  note: '读后感或摘抄，每行一页',
  file: '书封（选填）',
  render({ entry, room, index, img, node, btn }) {
    room.pull(index)
    if (entry.image) img(entry.image, node('div', '', undefined, 'book-cover'))
    const lines = entry.note.split(/\n+/).filter(Boolean)
    const sheet = node('div'),
      bar = node('div')
    function turn(k) {
      const page = (k + lines.length) % lines.length
      sheet.replaceChildren()
      node('p', lines[page], sheet, 'paper')
      bar.replaceChildren()
      if (lines.length > 1) {
        btn('上一页', () => turn(page - 1), bar)
        node('small', page + 1 + ' / ' + lines.length + '  ', bar)
        btn('下一页', () => turn(page + 1), bar)
      }
    }
    turn(0)
  },
}
