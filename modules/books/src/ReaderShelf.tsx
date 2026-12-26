import { useEffect, useRef, useState } from 'react'
import { Search, X, Upload, BookOpen, Plus } from 'lucide-react'
import Shelf, {coverCache, aspectRatioCache} from '../digital_bookshelf'
import { BOOKS, type Book } from './books'
import './reader.css'

const notes = [
  '冬天里的雪原，两个渐渐信任彼此的人。合上书以后，我还在想那段漫长的跋涉。',
  '记住了那盘旧磁带。那些当时不起眼的东西，后来都成了回忆的入口。',
  '世界重新安静下来，还是有人带着乐器赶路。',
  '想再读一次黄昏时的码头，看看那些没说出口的话。',
  '海潮涌进大厅的时候，我也想有一本记录潮汐的笔记。',
  '喜欢克拉拉隔着橱窗观察阳光的样子。',
  '读完这本书，想给家人打个电话。',
  '最喜欢海上航行的段落。'
]
const initial = BOOKS.map((book, i) => ({...book, notes: notes[i]}))
const database = new Promise<IDBDatabase>((resolve, reject) => {
  const request = indexedDB.open('taste-reading', 1)
  request.onupgradeneeded = () => request.result.createObjectStore('books')
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error)
})
export async function readBooks(): Promise<Book[]> {
  const db = await database
  return new Promise((resolve, reject) => {
    const request = db.transaction('books').objectStore('books').get('collection')
    request.onsuccess = () => resolve(request.result ?? initial)
    request.onerror = () => reject(request.error)
  })
}

export default function ReaderShelf() {
  const [revision, setRevision] = useState(0)
  const [items, setItems] = useState<Book[]>()
  const [edit, setEdit] = useState<Book | null>()
  const [error, setError] = useState('')
  useEffect(() => {
    readBooks().then(setItems).catch(() => setError('未能打开本地书架，请允许浏览器使用本地存储。'))
  }, [])
  if (!items) return <p>{error}</p>
  async function save(next: Book[]) {
    const db = await database
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction('books', 'readwrite')
      transaction.oncomplete = () => resolve()
      transaction.onabort = () => reject(transaction.error)
      transaction.objectStore('books').put(next, 'collection')
    })
    if (edit) {
      coverCache.delete(edit.id)
      aspectRatioCache.delete(edit.id)
    }
    setRevision(v => v+1)
    setItems(next)
    setEdit(undefined)
  }
  return <>
    <Shelf key={revision} items={items} edit={setEdit} />
    {edit !== undefined && <Editor book={edit} close={() => setEdit(undefined)}
      save={value => save(!value ? items.filter(b => b.id !== edit?.id) :
        edit ? items.map(b => b.id === edit.id ? value : b) : [value, ...items])} />}
  </>
}

export function Heading({count, add}: {count:number, add:()=>void}) {
  return <div className="shelf-title">
    <div><h1>我的书架</h1><span>{count} 本藏书</span></div>
    <button className="wine" onClick={add}><Plus size={18}/> 添加书籍</button>
  </div>
}

function Editor({book, close, save}: {
  book:Book | null, close:()=>void, save:(value:Book | null)=>Promise<void>
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [title, setTitle] = useState(book?.title || '')
  const [author, setAuthor] = useState(book?.author || '')
  const [note, setNote] = useState(book?.notes || '')
  const [cover, setCover] = useState(book?.coverUrl || '')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [results, setResults] = useState<Book[]>([])
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  async function search() {
    if (!title.trim() || busy) return
    setBusy(true)
    setMessage('查找中…')
    setResults([])
    try {
      const params = new URLSearchParams({q:title.trim(), lang:'zh', fields:'title,author_name,cover_i', limit:'6'})
      const response = await fetch('https://openlibrary.org/search.json?' + params, {signal:AbortSignal.timeout(7000)})
      if (!response.ok) throw Error()
      const {docs} = await response.json()
      setResults(docs.map((d:{title:string,author_name?:string[],cover_i?:number}) => ({
        title:d.title, author:d.author_name?.join('、') || '',
        coverUrl:d.cover_i ? 'https://covers.openlibrary.org/b/id/'+d.cover_i+'-L.jpg?default=false' : ''
      })))
      setMessage(docs.length ? '请选择版本' : '没有匹配结果，可直接填写或上传封面。')
    } catch {
      setMessage('暂时无法联网查书，可以手动填写并上传封面。')
    } finally { setBusy(false) }
  }
  async function upload(file?: File) {
    if (!file) return
    setBusy(true)
    try {
      const image = await createImageBitmap(file)
      const canvas = document.createElement('canvas')
      const scale = Math.min(1, 1200 / Math.max(image.width,image.height))
      canvas.width = image.width * scale
      canvas.height = image.height * scale
      canvas.getContext('2d')!.drawImage(image,0,0,canvas.width,canvas.height)
      image.close()
      setCover(canvas.toDataURL('image/jpeg',.9))
      setMessage('')
      setResults([])
    } catch { setMessage('图片无法读取，请换一张。') }
    finally { setBusy(false) }
  }
  async function submit(remove=false) {
    if (busy) return
    setBusy(true)
    try {
      await save(remove ? null : {
        id:book?.id || crypto.randomUUID(), isbn:book?.isbn || '', gr:'', year:book?.year || 0,
        title:title.trim(), author:author.trim(), notes:note.trim(), synopsis:'', mult:1,
        coverUrl:cover, coverLocked:true
      })
    } catch { setMessage('保存失败，请检查浏览器存储空间。'); setBusy(false) }
  }
  return <dialog className="book-form" ref={dialog} onCancel={close} aria-label="书籍信息">
    <form onSubmit={e => {e.preventDefault(); if (title.trim()) submit()}}>
      <div className="row"><h2>{book ? '编辑书籍' : '添加书籍'}</h2><button type="button" aria-label="关闭" onClick={close}><X/></button></div>
      <div className="fields">
        <label className="upload">
          {cover ? <img src={cover} alt="封面" onError={()=>{setCover('');setMessage('封面加载失败，可上传图片。')}}/> : <div><BookOpen/><strong>{title || '书籍封面'}</strong></div>}
          <span><Upload size={15}/> {cover?'更换':'上传'}封面</span>
          <input type="file" accept="image/*" hidden disabled={busy} onChange={e=>upload(e.target.files?.[0])}/>
        </label>
        <div>
          <label>书名<div className="lookup"><input required value={title} placeholder="输入书名或 ISBN" onChange={e=>setTitle(e.target.value)}
            onKeyDown={e=>{if(e.key==='Enter' && !e.nativeEvent.isComposing){e.preventDefault();search()}}}/>
            <button type="button" disabled={busy} onClick={search} aria-label="搜索图书"><Search size={19}/>搜书</button></div></label>
          <label>作者<input value={author} placeholder="作者姓名" onChange={e=>setAuthor(e.target.value)}/></label>
        </div>
      </div>
      <p role="status">{message}</p>
      {results.length>0 && <div className="matches">{results.map((item,i)=><button type="button" key={i} onClick={()=>{
        setTitle(item.title); setAuthor(item.author); setCover(item.coverUrl || ''); setResults([]); setMessage('')
      }}>{item.coverUrl && <img src={item.coverUrl} alt="" />}<span>{item.title}<small>{item.author}</small></span></button>)}</div>}
      <label>读后感 / 摘抄<textarea rows={4} value={note} onChange={e=>setNote(e.target.value)} placeholder="写下读完这本书时的感受…"/></label>
      <div className="row">{book ? <button type="button" disabled={busy} onClick={()=>{if(confirm('确定从书架移除这本书和笔记？'))submit(true)}}>移出书架</button> : <small>保存在此浏览器</small>}
        <button className="wine" disabled={busy || !title.trim()}>{book?'保存修改':'放入书架'}</button></div>
    </form>
  </dialog>
}
