export default {
  id: 'music',
  label: '音乐',
  station: '唱片机',
  title: '歌名',
  note: '歌手、专辑或听歌时的故事',
  file: '本地音频',
  render({ entry, play, node, panel }) {
    const disc = node('div', '', panel, 'disc')
    const player = play()
    disc.style.animationPlayState = player.paused ? 'paused' : 'running'
    node('p', entry.note, panel, 'muted')
  },
}
