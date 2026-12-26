// Adapted from Swiper's Thumbs Gallery demo (v11.2.10).
const examples = [
 ['3783958','爱乐之城','La La Land','达米恩·查泽雷',2016,'最后那段想象中的人生，让我坐在座位上看完了所有字幕。'],
 ['0118694','花样年华','In the Mood for Love','王家卫',2000,'散场以后一路走回家，脑子里还是那条昏黄的楼梯。'],
 ['0112471','爱在黎明破晓前','Before Sunrise','理查德·林克莱特',1995,'想在陌生的城市里，和一个人一直聊到天亮。'],
 ['2278388','布达佩斯大饭店','The Grand Budapest Hotel','韦斯·安德森',2014,'粉色的酒店，紫色的制服，和一个早已远去的世界。'],
 ['0335266','迷失东京','Lost in Translation','索菲亚·科波拉',2003,'东京的夜晚，隔着车窗也能感到孤独。'],
 ['0109424','重庆森林','Chungking Express','王家卫',1994,'每次路过便利店，都会想起那些凤梨罐头。'],
 ['0211915','天使爱美丽','Amélie','让-皮埃尔·热内',2001,'原来一只小小的铁盒也能装下整个童年。'],
 ['0381681','爱在日落黄昏时','Before Sunset','理查德·林克莱特',2004,'巴黎的傍晚，时间走得比他们快。'],
 ['0112913','堕落天使','Fallen Angels','王家卫',1995,'喜欢结尾那一小段摩托车上的夜风。'],
 ['0112682','童梦失魂夜','The City of Lost Children','让-皮埃尔·热内、马克·卡罗',1995,'像一场潮湿的绿色梦境。'],
 ['0120735','两杆大烟枪','Lock, Stock and Two Smoking Barrels','盖·里奇',1998,'故事里的每一个巧合都刚刚好。'],
 ['0245429','千与千寻','Spirited Away','宫崎骏',2001,'最想再坐一次那趟水上的列车。']
].map(([id,title,original,director,year,note])=>({
 id,title,original,director,year,note,poster:'tt'+id+'poster.jpg',background:'tt'+id+'background.jpg'
}))
const $ = selector => document.querySelector(selector)
const dialog = $('dialog')
const form = $('form')
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
const db = new Promise((resolve,reject)=>{
 const open = indexedDB.open('taste-cinema',1)
 open.onupgradeneeded = ()=>open.result.createObjectStore('movies')
 open.onsuccess = ()=>resolve(open.result)
 open.onerror = ()=>reject(open.error)
})
async function readMovies(){
 const database = await db
 return new Promise((resolve,reject)=>{
   const request = database.transaction('movies').objectStore('movies').get('collection')
   request.onsuccess = ()=>resolve(request.result ?? examples)
   request.onerror = ()=>reject(request.error)
 })
}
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
 localStorage.setItem('lastMovie',current.id)
 info.append(element('h1',current.title),element('em',current.original))
 info.append(element('p',[current.year,current.director].filter(Boolean).join('   ·   '),'credit'))
 info.append(element('p',current.note,'note'))
 const edit=element('button',current.note?'编辑电影':'写观影感想')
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
 $('#count').textContent=films.length
 $('footer').hidden=!films.length
 for(const film of films){
   const frame=element('div','','swiper-slide')
   if(!film.background) frame.classList.add('custom')
   if(film.background || film.poster) frame.append(picture(film.background || film.poster,''))
   stage.append(frame)
   const thumb=element('button','','swiper-slide')
   thumb.setAttribute('aria-label',film.title)
   if(film.poster) thumb.append(picture(film.poster,film.title))
   else thumb.textContent=film.title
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
 editing=movie
 form.reset()
 $('output').textContent=''
 $('#mode').textContent=movie?'编辑电影':'添加电影'
 $('#remove').hidden=!movie
 for(const name of ['title','original','director','year','note']){
   form.elements[name].value=movie?.[name] || ''
 }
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
async function persist(next,id){
 $('#save').disabled=true
 try{
   const database=await db
   await new Promise((resolve,reject)=>{
     const transaction=database.transaction('movies','readwrite')
     transaction.oncomplete=resolve
     transaction.onabort=reject
     transaction.objectStore('movies').put(next,'collection')
   })
   films=next
   dialog.close()
   render(id)
 }catch{ $('output').textContent='无法保存，请检查浏览器存储空间。' }
 finally{ $('#save').disabled=false }
}
form.onsubmit=e=>{
 e.preventDefault()
 const fields=Object.fromEntries(new FormData(form))
 if(!fields.title.trim()){ $('output').textContent='请填写片名';return }
 const movie={...fields,id:editing?.id || crypto.randomUUID(),poster,
   background:poster===editing?.poster?editing?.background:null}
 persist(editing?films.map(f=>f.id===movie.id?movie:f):[movie,...films],movie.id)
}
$('#remove').onclick=()=>{
 if(confirm('从片单移除《'+editing.title+'》和观影感想？')){
   const index=films.indexOf(editing)
   const next=films.filter(f=>f!==editing)
   persist(next,next[Math.min(index,next.length-1)]?.id)
 }
}
readMovies().then(data=>{
 films=data
 render(localStorage.getItem('lastMovie'))
}).catch(()=>{$('.details').textContent='请允许浏览器使用本地存储后刷新页面。'})
