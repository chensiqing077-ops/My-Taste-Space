// Adapted from Swiper's Thumbs Gallery demo (v11.2.10).
const room = window.frameElement.media
const $ = selector => document.querySelector(selector)
const dialog = $('dialog')
const form = $('form')
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
let films, galleryTop, galleryThumbs, current, editing, poster
function element(tag,text,style){
 const node=document.createElement(tag)
 node.textContent=text || ''
 if(style) node.className=style
 return node
}
function picture(src,alt){
 const image=new Image()
 image.alt=alt
 image.src=src
 return image
}
function describe(index){
 current=films[index]
 const info=$('.details')
 info.replaceChildren()
 if(!current){
   info.append(element('h1','私人放映室'))
   return
 }

 info.append(element('h1',current.title),element('em',current.original))
 info.append(element('p',[current.year,current.director].filter(Boolean).join('   ·   '),'credit'))
 info.append(element('p',current.note,'note'))
 const edit=element('button',current.demo?'添加到我的片单':current.note?'编辑电影':'写观影感想')
 edit.onclick=()=>openEditor(current)
 info.append(edit)
}
function render(id){
 galleryTop?.destroy()
 galleryThumbs?.destroy()
 const stage=$('.gallery-top .swiper-wrapper')
 const strip=$('.gallery-thumbs .swiper-wrapper')
 stage.replaceChildren()
 strip.replaceChildren()
 const count=films.filter(f=>!f.demo).length
 $('#count').textContent=count ? count+' 部 · 含示例' : '示例'
 $('footer').hidden=!films.length
 for(const film of films){
   const frame=element('div','','swiper-slide')
   if(!film.background) {
     frame.classList.add('custom')
     const ambient=picture(film.poster,'')
     ambient.className='ambient'
     frame.append(ambient)
   }
   if(film.background || film.poster) frame.append(picture(film.background || film.poster,''))
   stage.append(frame)
   const thumb=element('button','','swiper-slide')
   thumb.setAttribute('aria-label',film.title)
   if(film.poster) thumb.append(picture(film.poster,film.title))
   else thumb.textContent=film.title
   if(film.demo) thumb.append(element('span',film.title,'demo'))
   strip.append(thumb)
 }
 const start=Math.max(0,films.findIndex(f=>f.id===id))
 describe(start)
 if(!films.length) return
 const speed=reduced?0:740
 galleryThumbs=new Swiper('.gallery-thumbs',{
   spaceBetween:18,slidesPerView:'auto',freeMode:true,watchSlidesProgress:true,speed,
   a11y:{slideRole:'button',slideLabelMessage:''}
 })
 galleryTop=new Swiper('.gallery-top',{
   initialSlide:start,speed,rewind:true,effect:'fade',fadeEffect:{crossFade:true},
   navigation:{nextEl:'#next',prevEl:'#prev'},
   thumbs:{swiper:galleryThumbs,autoScrollOffset:1},
   on:{slideChange(swiper){describe(swiper.activeIndex)}}
 })
}
document.addEventListener('keydown',e=>{
 if(dialog.open || !films?.length) return
 if(e.key==='ArrowRight') galleryTop.slideNext()
 if(e.key==='ArrowLeft') galleryTop.slidePrev()
})
function showPoster(url){
 poster=url
 const img=$('.upload img')
 img.hidden=!url
 if(url) img.src=url
 $('.upload span').textContent=url?'更换海报':'上传海报'
}
function openEditor(movie){
 editing=movie?.demo?null:movie
 form.reset()
 $('output').textContent=''
 $('#mode').textContent=editing?'编辑电影':'添加电影'
 $('#remove').hidden=!editing
 for(const name of ['title','original','director','year','note']){
   form.elements[name].value=movie?.[name] || ''
 }
 form.elements.date.value=movie?.date || room.today
 showPoster(movie?.poster)
 dialog.showModal()
}
$('#add').onclick=()=>openEditor(null)
$('#close').onclick=()=>dialog.close()
$('.upload input').onchange=async e=>{
 const file=e.target.files[0]
 if(!file) return
 $('#save').disabled=true
 try{
   const bitmap=await createImageBitmap(file)
   const scale=Math.min(1,1400/Math.max(bitmap.width,bitmap.height))
   const canvas=element('canvas')
   canvas.width=bitmap.width*scale
   canvas.height=bitmap.height*scale
   canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)
   bitmap.close()
   if(e.target.files[0]===file) showPoster(canvas.toDataURL('image/jpeg',.9))
 }catch{ $('output').textContent='图片读取失败，请换一张。' }
 finally{ $('#save').disabled=false }
}
async function persist(movie) {
 if ($('#save').disabled) return
 $('#save').disabled=$('#remove').disabled=true
 try {
   const id=movie ? await room.save(movie) : await room.remove(editing.id)
   films=room.list()
   dialog.close()
   render(id)
 } catch (e) { $('output').textContent=e.message }
 finally { $('#save').disabled=$('#remove').disabled=false }
}
form.onsubmit=e=>{
 e.preventDefault()
 const fields=Object.fromEntries(new FormData(form))
 if(!fields.title.trim()){ $('output').textContent='请填写片名';return }
 if(!poster){ $('output').textContent='请上传海报';return }
 persist({...fields,id:editing?.id,poster})
}
$('#remove').onclick=()=>{
 if(confirm('从片单移除《'+editing.title+'》和观影感想？')) persist(null)
}
films=room.list()
render(room.selected)
if(room.add) openEditor(null)
