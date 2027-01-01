import { useEffect, useRef, useState } from 'react'
import { Search, X, Upload, BookOpen, Plus } from 'lucide-react'
import Shelf, {coverCache, aspectRatioCache} from '../digital_bookshelf'
import { createRoot } from 'react-dom/client'
import type { Book } from './books'

const room = window.frameElement.media
export default function ReaderShelf() {
  const [revision, setRevision] = useState(0)
  const [items, setItems] = useState(room.list)
  const [edit, setEdit] = useState(room.add ? null : undefined)
  async function save(value) {
    if (value) await room.save(value)
    else await room.remove(edit.id)
    coverCache.clear()
    aspectRatioCache.clear()
    setItems(room.list())
    setRevision(v => v + 1)
    setEdit(undefined)
  }
  return <>
    <Shelf key={revision} items={items} edit={setEdit}/>
    {edit !== undefined && <Editor book={edit} close={() => setEdit(undefined)} save={save}/>}
  </>
}

export function Heading({count, add}: {count:number, add:()=>void}) {
  return <div className="shelf-title">
    <div><h1>我的书架</h1><span>{count ? count+' 本 · 含示例' : '示例书架'}</span></div>
    <button className="wine" onClick={add}><Plus size={18}/> 添加书籍</button>
  </div>
}

function Editor({book, close, save}: {
  book:Book | null, close:()=>void, save:(value:Book | null)=>Promise<void>
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [title, setTitle] = useState(book?.title || '')
  const [date, setDate] = useState(book?.date || room.today)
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
    if (!remove && !note.trim()) {setMessage('请填写读后感或摘抄'); return}
    setBusy(true)
    try {
      await save(remove ? null : {
        id:book?.demo ? undefined : book?.id, date, isbn:book?.isbn || '', gr:'', year:book?.year || 0,
        title:title.trim(), author:author.trim(), notes:note.trim(), synopsis:'', mult:1,
        coverUrl:cover, coverLocked:true
      })
    } catch (e) { setMessage(e.message || '保存失败，请检查浏览器存储空间。'); setBusy(false) }
  }
  return <dialog className="book-form" ref={dialog} onCancel={close} aria-label="书籍信息">
    <form onSubmit={e => {e.preventDefault(); if (title.trim()) submit()}}>
      <div className="row"><h2>{book && !book.demo ? '编辑书籍' : '添加书籍'}</h2><button type="button" aria-label="关闭" onClick={close}><X/></button></div>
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
      {results.length>0 && <div className="matches">{results.map((item,i)=><button type="button" key={i} onClick={async()=>{
        setTitle(item.title); setAuthor(item.author); setResults([]); setMessage('')
        if (item.coverUrl) {
          setBusy(true)
          try {
            const r = await fetch(item.coverUrl, {signal:AbortSignal.timeout(7000)})
            if (!r.ok) throw Error()
            await upload(await r.blob())
          } catch { setMessage('封面下载失败，可手动上传。') }
          finally { setBusy(false) }
        }
      }}>{item.coverUrl && <img src={item.coverUrl} alt="" />}<span>{item.title}<small>{item.author}</small></span></button>)}</div>}
      <label>收藏日期<input type="date" required value={date} onChange={e=>setDate(e.target.value)}/></label>
      <label>读后感 / 摘抄<textarea rows={4} value={note} onChange={e=>setNote(e.target.value)} placeholder="写下读完这本书时的感受…"/></label>
      <div className="row">{book && !book.demo ? <button type="button" disabled={busy} onClick={()=>{if(confirm('确定从书架移除这本书和笔记？'))submit(true)}}>移出书架</button> : <small>保存在此浏览器</small>}
        <button className="wine" disabled={busy || !title.trim()}>{book && !book.demo?'保存修改':'放入书架'}</button></div>
    </form>
  </dialog>
}

createRoot(document.getElementById('root')).render(<ReaderShelf/>)
