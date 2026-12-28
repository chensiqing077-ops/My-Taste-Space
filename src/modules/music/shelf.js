import {Scene, Group, OrthographicCamera, Vector3} from 'three'
const scene=new Scene(), camera=new OrthographicCamera(0,960,0,-540,.1,3000),disc3=new Group(),face=new Group()
camera.position.z=1000;camera.updateMatrixWorld();scene.add(disc3);disc3.add(face)
const deg=Math.PI/180, clip=t=>Math.min(1,Math.max(0,t)),ease=t=>clip(t)**2*(3-2*clip(t))
const ring=(r,c,a=1,w=0)=>`<circle r="${r}" opacity="${a}" ${w?'fill="none" stroke="'+c+'" stroke-width="'+w+'"':'fill="'+c+'"'} />`
const grad=(id,...colors)=>`<linearGradient id="${id}" x2="0.25" y2="1">${colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="#'+c+'"/>').join('')}</linearGradient>`
const txt=(x,y,s,t,c='#3d332b')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}">${t}</text>`
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const steel='url(#steel)'
const defs=`<defs>${grad('steel','65615c','fff7e3','a6a098','504b46','e1d7c4','766859')}${grad('wood','b87644','794024','a95c32','78412c')}${grad('room','eee7d8','faf6ed','e1d6c4')}${grad('sky','cc452b','f79b5a','f9dd99')}${grad('wax','191819','383437','0d0e10','29292b','101112')}
<radialGradient id="glow"><stop stop-color="#ff7830"/><stop offset="1" stop-color="#ffab43" stop-opacity="0"/></radialGradient>
<clipPath id="edge"><circle r="168"/></clipPath><clipPath id="sticker"><circle r="51"/></clipPath>
<clipPath id="box"><rect x="363" y="99" width="510" height="342" rx="23"/></clipPath>
<g id="art"><rect width="260" height="260" fill="url(#sky)"/><circle cx="172" cy="119" r="47" fill="#fff3bd"/><path fill="#573934" d="M0 117L47 145 110 155 260 125V260H0Z"/><path fill="#244747" d="M0 173L140 162 221 130 260 97V260H0Z"/><path fill="#162f32" d="M0 133L80 166 176 185 260 161V260H0Z"/>${rep(38,i=>'<path stroke="#f7d197" opacity="'+(.15+i%4*.12)+'" d="M'+(145+30*Math.sin(i*14))+' '+(167+i*2.4)+'h'+(11+i%6*5)+'"/>')}${txt(15,53,47,'Low Sun','#fff2cf')}${txt(18,76,10,'T H E   T I D E S     /    0 1','#fff1d2')}${txt(16,241,11,'STEREO    •    33 ⅓','#f6e6c7')}</g></defs>`
const base=`<rect width="960" height="540" fill="url(#room)" opacity=".6"/><path d="M0 0H340L0 215ZM378 0H600L0 310V237Z" fill="#fff" opacity=".25"/>
${txt(56,54,16,'M  /  T     RECORDS')}${txt(740,54,13,'TRACK_INFO')}
<g transform="translate(3 21)">${rep(15,i=>'<rect x="'+(363-i)+'" y="'+(100-i)+'" width="'+(510+i*2)+'" height="'+(342+i*2)+'" rx="30" fill="#422716" opacity=".018"/>')}</g>
<rect x="363" y="115" width="510" height="349" rx="23" fill="#542d1a"/><rect x="363" y="99" width="510" height="342" rx="23" fill="url(#wood)" stroke="#dd9b65"/>
<g clip-path="url(#box)">${rep(205,i=>'<path d="M358 '+(99+i*1.7)+'q130 '+(Math.sin(i*.19)*9)+' 248 0t285 -3" stroke="'+(i%3?'#371c0b':'#ffca92')+'" opacity="'+(.05+i%5*.021)+'" fill="none"/>')}</g>
<g transform="translate(565 276) scale(1 .85)">${ring(187,'#361f18',.7)}${ring(184,steel)}${ring(179,'#151417')}${rep(14,i=>ring(20+i*11,'#3c3937',.65,2))}</g>
<g transform="translate(565 269)">${ring(5,steel)}</g>
<g transform="translate(805 388) scale(1 .84)">${ring(29,'#532d1a')}${ring(26,steel)}${ring(21,'#dfd1b8')}${ring(19,steel)}<path stroke="#2c241a" stroke-width="2" d="M0 -20V-10"/></g>
${txt(774,333,11,'33  /  45','#ffe3b9')}`
const grooves=rep(95,i=>ring(62+i*1.09,i%4?'#cfcabf':'#000',i%19===0?.4:.115,i%19===0?1.6:.42))
const shine=rep(34,i=>'<path fill="#fff1dc" opacity=".019" d="M0 0 L'+(-70+i*2)+' -173 H'+(70-i*2)+'Z" />')
function project(x,y){let p=face.localToWorld(new Vector3(x,-y,0)).project(camera);return [(p.x+1)*480,(1-p.y)*270]}
function matrix(){let [x,y]=project(0,0),a=project(1,0),b=project(0,1);return [a[0]-x,a[1]-y,b[0]-x,b[1]-y,x,y].join(' ')}
function frame(t,angle,velocity=0,cursor=null){
let u=ease(t/1.18),v=ease((t-.86)/.55),arm=ease((t-1.3)/.75),x=197+368*u,y=260+9*u-56*Math.sin(Math.PI*u),scale=.748+.252*u
disc3.position.set(x,-y,60*(1-v));disc3.rotation.x=Math.acos(1-.15*v);disc3.scale.setScalar(scale);face.rotation.z=-deg*angle;scene.updateMatrixWorld()
let beam=angle*.24-49+6*Math.sin(angle*deg),s=1-.15*v
let record=`<g transform="translate(${x} ${y+6}) scale(${scale} ${scale*s})">${ring(170,'#191719',.6)}</g>
<g transform="translate(${x} ${y}) scale(${scale} ${scale*s})">${ring(170,'url(#wax)')}${ring(168,'#a9a5a0',.55,1)}${grooves}<g clip-path="url(#edge)" opacity="${.68+Math.min(.32,Math.abs(velocity)*.0005)}"><g transform="rotate(${beam})">${shine}<g transform="rotate(180)">${shine}</g></g></g>${ring(58,'#111')}${ring(55,'#393737')}</g>
<g transform="matrix(${matrix()})"><g clip-path="url(#sticker)"><use href="#art" transform="translate(-52 -52) scale(.4)"/></g>${ring(5,steel)}${ring(3,'#201d18')}</g>`.replaceAll('href=', 'xlink:href=')
let sleeve=`<g transform="translate(67 130)"><rect x="-2" y="9" width="261" height="261" fill="#4d3124" opacity=".17"/><use xlink:href="#art"/><path d="M4 1V259" stroke="#fff" opacity=".28"/></g>`
let pointer=cursor?`<g transform="translate(${cursor[0]} ${cursor[1]})">${ring(18,'#ffb34c',cursor[2]?.52:0)}<path d="M0 0L3 23L9 17L15 28L20 25L14 14L23 13Z" fill="#232323" stroke="white" stroke-width="1.6"/></g>`:''
return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 960 540" width="960" height="540" font-family="Georgia,serif">${defs}${base}<ellipse cx="610" cy="456" rx="306" ry="39" fill="url(#glow)" opacity="${v*.7}"/>${record}${sleeve}
<g transform="translate(804 163)">${ring(32,'#442c22')}${ring(28,steel)}${ring(19,'#322e29')}<g transform="rotate(${arm*31})"><path d="M4 0V115L-7 136" stroke="#211915" stroke-width="13" opacity=".42" fill="none"/><path d="M0 -26V112L-11 133" stroke="${steel}" stroke-width="10" fill="none"/><path d="M-3 0V112L-14 133" stroke="#fff" opacity=".7" stroke-width="2" fill="none"/><rect x="-12" y="-34" width="24" height="30" rx="5" fill="${steel}"/><rect x="-18" y="124" width="18" height="33" rx="3" transform="rotate(23 -9 124)" fill="#292724" stroke="#d6bc93"/>${ring(10,steel)}</g></g>
${txt(67,444,20,songs[index][track])}${txt(68,468,13,albums[index][1]+'   ·   '+albums[index][0])}${txt(68,505,13,t<0?'01    /    Open the sleeve':t<1.45?'唱片上盘中':Math.abs(velocity)>2?'拖动黑胶旋转':'轻点或拖动黑胶')}${pointer}</svg>`
}
const albums=[
['Lumen','Mira','2010','213844','ffe486'],['Violet','Lou Lake','2011','b9afd4','312946'],['Mono','Kit Lee','2012','e44526','191918'],['Dune','Nora Hill','2014','ecd4ac','923c20'],['Echo','Olio','2016','1b2927','e3e8cc'],['Tango','Sola','2019','f1ba35','aa3021'],['Blue Hour','Finn West','2021','244e9b','f2efd9'],['Low Sun','The Tides','2026','c65034','ffebc7'],['Bloom','Iris','2025','f2c3b9','be3024'],['Orbit','Jan Vale','2024','161d30','d4c7a9'],['Still','River','2023','a0c5bd','1b4836'],['Noon','Yuki','2022','faf4dd','ed482b'],['Wave','Aster','2020','653644','eeb477'],['Solo','Theo','2018','e3dfcf','1d2632'],['Moss','Maia','2015','465b40','eaca82']]
const wrap=i=>(i%albums.length+albums.length)%albums.length
const arts=albums.map(([name,artist,year,b,f],i)=>{
if(i===7)return defs.split('<g id="art">')[1].split('</defs>')[0].slice(0,-4)
const motif=[
rep(20,j=>'<circle cx="137" cy="151" r="'+(j*6)+'" stroke-width="2" fill="none" stroke="currentColor"/>'),
'<path d="M0 120Q95 220 260 80V260H0Z"/>',
rep(6,j=>'<rect x="'+(j*44)+'" y="89" width="29" height="130"/>'),
'<circle cx="130" cy="142" r="66"/><path fill="#d99e66" d="M0 230L175 136L260 195V260H0"/>',
rep(10,j=>'<ellipse cx="130" cy="146" rx="110" ry="32" transform="rotate('+j*18+' 130 146)" fill="none" stroke="currentColor"/>'),
'<path d="M0 110L115 170 260 78 184 193 260 260H0L76 198Z"/>',
rep(14,j=>'<path d="M-10 '+(92+j*11)+'q50 -35 135 0t150 0" fill="none" stroke="currentColor" stroke-width="4"/>'),
'',
rep(8,j=>'<ellipse cx="130" cy="100" rx="27" ry="52" transform="rotate('+j*45+' 130 150)"/>')+'<circle cx="130" cy="150" r="24" fill="#562d26"/>',
'<circle cx="130" cy="143" r="64"/>'+rep(6,j=>'<ellipse cx="130" cy="143" rx="126" ry="'+(17+j*4)+'" fill="none" transform="rotate(-27 130 143)" stroke="#bc8050" stroke-width="2"/>'),
rep(8,j=>'<path d="M0 '+(86+j*19)+'l100 -20 65 8 95 -20v150H0Z" opacity=".24"/>'),
'<circle cx="130" cy="155" r="85"/>',
rep(12,j=>'<path d="M0 '+(90+j*12)+'q100 62 140 0t120 0" fill="none" stroke="currentColor" stroke-width="3"/>'),
'<path d="M0 80H260L0 260H260Z"/>',
rep(7,j=>'<ellipse cx="'+(22+j*37)+'" cy="155" rx="14" ry="'+(94-j*9)+'"/>')
][i]
return '<rect width="260" height="260" fill="#'+b+'"/><g color="#'+f+'" fill="currentColor">'+motif+'</g><g font-style="italic">'+txt(13,53,49,name,'#'+f)+'</g>'+txt(16,71,10,artist.toUpperCase()+'   /   '+year,'#'+f)
})
function player(i,t,a,v){
let [name,artist,y]=albums[i]
return frame(t,a,v).replace(/<g id="art">.*?<\/defs>/s,()=>'<g id="art">'+arts[i]+'</g></defs>').replace('Low Sun</text><text x="68"',name+'</text><text x="68"').replace('The Tides   ·   2026',artist+'   ·   '+y)
}
function shelf(p,w=960){
let mid=w/2,n=Math.round(p),idx=wrap(n),[name,artist,y]=albums[idx]
let row=Array.from({length:15},(_,j)=>n+j-7).sort((a,b)=>Math.abs(b-p)-Math.abs(a-p)).map(k=>{
let d=k-p,l=Math.abs(d),u=ease(l),s=Math.sign(d),i=wrap(k),[title,,yr,b,f]=albums[i]
let x=mid+s*(124*u+53*l),h=236-u*(27+Math.min(12,l*2)),a=(236-155*u)/260,m=-s*u*.055
return `<g data-k="${k}" transform="translate(${x} ${365-h/2})"><ellipse cy="${h/2+4}" rx="${146*a}" ry="7" fill="#412407" opacity=".18"/><g transform="matrix(${a} ${m} 0 ${h/260} ${-130*a} ${-h/2-m*130})"><svg width="260" height="260" overflow="hidden">${arts[i]}</svg><rect width="260" height="260" fill="url(#shine)" opacity="${u*.8+.14}"/><path d="M4 0V260" stroke="#fff" opacity=".35"/></g><g transform="translate(${s*130*a} ${-h/2-7*u}) scale(${u} 1)"><rect x="${s<0?-12:0}" width="12" height="${h}" fill="#${b}"/><g transform="translate(${s*6+3} 8) rotate(90)">${txt(0,0,8,title.toUpperCase()+'    /    '+yr,'#'+f)}</g><rect x="${s<0?-12:0}" width="12" height="${h}" fill="url(#shine)"/></g></g>`
}).join('')
return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} 540" width="${w}" height="540" font-family="Georgia,serif">${defs}<defs><linearGradient id="shine"><stop stop-color="#23170e" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-opacity=".4"/></linearGradient>${grad('ledge','e0cfb7','ae9374','efe6d6')}</defs><rect width="100%" height="540" fill="transparent"/><path d="M28 54H${w-28}" stroke="#d9cfc0"/><circle cx="39" cy="31" r="11" fill="#28231c"/><circle cx="39" cy="31" r="4" fill="#d35d36"/>${txt(58,37,18,'My Taste Space')}${txt(w-133,36,11,'')}<g font-style="italic">${txt(28,99,37,'On the shelf.')}</g>${txt(w-124,95,13,'我的唱片架')}<rect y="363" width="100%" height="18" fill="url(#ledge)"/>${row}<g text-anchor="middle">${txt(mid,407,12,String(idx+1).padStart(2,'0')+'    /    '+albums.length,'#b85431')}${txt(mid,443,Math.min(32,420/name.length),name)}${txt(mid,466,15,artist+'   ·   '+y,'#766858')}${txt(mid,513,13,'左右滑动挑选　·　点封面查看曲目','#816e5f')}</g></svg>`
}
let track=0, remembered={},stars={},busy=false
try{stars=JSON.parse(localStorage.mtsStars||'{}')}catch{}
const songs=albums.map(([n])=>[n,'Morning Walk','Between Us','Letter','Half Light','Blue','Long Way Home','Passing By','Sunday','Afterglow'])
const side=j=>j<5?'A':'B',num=j=>String(j+1).padStart(2,'0')
function spread(i,j,t=1){
const [n,a,y,col]=albums[i],ink='#'+col,op=ease(t*1.45),pull=ease((t-.42)/.58),x=316-136*op
const label=(x,y,s,str,c=ink)=>txt(x,y,s,str,c)
const key=i+'-',heart=k=>stars[key+k]?'♥':'♡'
return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 960 540" width="960" height="540" font-family="Georgia,serif">${defs}
<defs><linearGradient id="paper"><stop stop-color="#b2a894"/><stop offset=".035" stop-color="#eae3d5"/><stop offset=".14" stop-color="#faf5e9"/><stop offset="1" stop-color="#f5eedf"/></linearGradient>
<linearGradient id="film" x2="1" y2=".3"><stop stop-color="#fff" stop-opacity=".24"/><stop offset=".48" stop-color="#fff" stop-opacity="0"/><stop offset=".95" stop-opacity=".08"/><stop offset="1" stop-opacity=".34"/></linearGradient>
${grad('lp','101012','272728','090909','565658','171719','090909','454548','101012')}</defs>
<rect width="960" height="540" fill="#f5efe3" opacity=".18"/><rect width="960" height="540" opacity=".055" fill="${ink}"/>
<g data-act="close"><rect width="170" height="58" fill="transparent"/>${label(28,35,14,'←　唱片架')}</g>
${label(773,34,11,'M / T     RECORDS     •     '+num(i))}
<g transform="translate(${-90*(1-op)} 0)">
<rect x="170" y="88" width="763" height="375" rx="8" opacity=".11" fill="#453527"/>
<g transform="translate(${367-170*pull} 268)"><circle r="185" fill="url(#lp)" stroke="#151515" stroke-width="3"/>${rep(83,k=>ring(64+1.42*k,k%16?'#eee':'#000',k%16?.13:.9,k%16?.45:2))}<circle r="61" fill="${ink}"/><circle r="5" fill="#eee"/></g>
<g transform="translate(${x+374} 80) scale(${op} 1)"><rect width="374" height="374" fill="url(#paper)" stroke="#c5b9a6"/>
${label(31,46,Math.min(35,415/n.length),n)}${label(32,70,12,a+'     /     '+y+'      ·      '+(i>=15?(songs[i].length>10?'‹ 翻页 ›':items[i-15].tracks.length+' TRACKS'):[7,9].includes(i)?'10 TRACKS':'曲目选录'))}
${songs[i].length>10?'<g data-act="older"><rect x="218" y="48" width="50" height="28" fill="#eee9df"/>'+label(222,67,12,'上一页')+'</g><g data-act="newer"><rect x="272" y="48" width="50" height="28" fill="#eee9df"/>'+label(276,67,12,'下一页')+'</g>':''}<g data-act="album">${label(331,44,22,heart('all'))}</g>
${songs[i].slice(Math.floor(j/10)*10,Math.floor(j/10)*10+10).map((title,k)=>{let b=97+k*20+(k>=5?14:0)
k+=Math.floor(j/10)*10;return `<g transform="translate(0 ${b})"><g data-act="t${k}"><rect x="24" y="-14" width="287" height="20" rx="3" fill="${ink}" opacity="${j===k?.13:0}"/>${label(32,0,11,(i>=15?num(k):side(k)+(k<5?k+1:k-4)))}${label(67,0,Math.min(13,190/Math.min(24,title.length)),title.slice(0,24))}${label(266,0,11,j===k?'●':'')}${j===k?'<circle cx="18" cy="-4" r="3" fill="#bf542a"/>':''}</g><g data-act="f${k}"><rect x="311" y="-14" width="44" height="20" fill="transparent"/>${label(332,1,15,heart(k))}</g></g>`}).join('')}
<path d="M30 190H350" stroke="${ink}" opacity=".24"/>
<g data-act="play"><rect x="28" y="315" width="320" height="39" rx="20" fill="${ink}"/><g text-anchor="middle">${label(188,340,14,'放上唱片机　→','#fffaf0')}</g></g></g>
<g transform="translate(${x-16} 80) scale(1.5 1.43846)"><svg width="260" height="260" viewBox="0 0 260 260">${arts[i]}</svg><rect width="260" height="260" fill="url(#film)"/><path d="M3 0V260M257 0V260" stroke="white" opacity=".26"/></g></g>
<g text-anchor="middle">${label(480,510,14,'SIDE '+side(j)+'　 /　'+num(j)+'　 ·　'+songs[i][j])}</g></svg>`
}

const stage=document.querySelector('main')
let start=null,nowT=-1,angle=0,speed=0,drag=null,last=performance.now(),auto=false
window.setSpinning=on=>{if(!stage.hidden){auto=on;speed=on?36:0}}
function paint(){stage.innerHTML=player(index,nowT,angle,speed).replace('TRACK_INFO',num(track)+'  ───  SIDE  '+side(track))}
function point(e){const b=stage.getBoundingClientRect(),x=(e.clientX-b.left)*960/b.width,y=(e.clientY-b.top)*540/b.height,dx=x-565,dy=(y-269)/.85;return{x,y,r:Math.hypot(dx,dy),a:Math.atan2(dy,dx)}}
function openRecord(){start=performance.now();angle=speed=0;auto=false;drag=null}
stage.onpointerdown=e=>{
let p=point(e)
if(p.x>67&&p.x<327&&p.y>130&&p.y<390){openRecord();return}
if(nowT<1.5||p.r>170)return
stage.setPointerCapture(e.pointerId);drag={...p,time:e.timeStamp,moved:0,was:auto};speed=0;auto=false}
stage.onpointermove=e=>{
let p=point(e);stage.style.cursor=drag?'grabbing':p.r<170&&nowT>1.5?'grab':p.x>67&&p.x<327&&p.y>130&&p.y<390?'pointer':'default'
if(!drag)return
let diff=p.a-drag.a,amount=p.r<10||drag.r<10?0:Math.atan2(Math.sin(diff),Math.cos(diff))*180/Math.PI
angle+=amount;speed=Math.max(-900,Math.min(900,speed*.35+amount*650/Math.max(5,e.timeStamp-drag.time)))
drag={...p,moved:drag.moved+Math.abs(amount),time:e.timeStamp,was:drag.was};paint()}
stage.onpointerup=e=>{if(!drag)return;if(drag.moved<2){auto=!drag.was;bridge.toggle(auto);speed=auto?36:0}else if(e.timeStamp-drag.time>85)speed=0;drag=null}
stage.onpointercancel=()=>{drag=null;speed=0}
window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();if(nowT<0)openRecord();else{auto=!auto;bridge.toggle(auto);speed=auto?36:0}}}
function tick(now){let dt=Math.min(.05,(now-last)/1000);last=now
if(start!==null){let before=nowT;nowT=(now-start)/1000;if(!drag&&(before<2.15||speed)){angle+=speed*dt;if(!auto)speed*=Math.exp(-1.22*dt);if(Math.abs(speed)<.8)speed=0;paint()}}
requestAnimationFrame(tick)}
requestAnimationFrame(tick)
const rack=document.querySelector('section'),view=document.querySelector('#view'),back=document.querySelector('#back')
const el=id=>document.getElementById(id),panel=el('panel'),info=el('info'),layers=el('haze').children
let items=[],imageData='',color='',requested=0,timer,prevIndex=-1,layer=0,notice
const escapeText=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function mount(o){
const i=albums.length,c=o.color||'395e68'
albums.push([escapeText(o.name),escapeText(o.artist||'个人收藏'),o.year||'收藏',c,'fff9e9'])
songs.push(o.tracks.length?o.tracks.map(escapeText):['未填写曲目'])
if(o.img){
const node=document.createElementNS('http://www.w3.org/2000/svg','image')
node.id='custom'+i;node.setAttribute('href',o.img);node.setAttribute('width',260);node.setAttribute('height',260)
document.querySelector('body>svg defs').append(node)
arts.push('<use href="#custom'+i+'"/>')
}else arts.push('<rect width="260" height="260" fill="#'+c+'"/><g transform="translate(195 180)">'+rep(22,k=>ring(12+6*k,'#ffedc8',.4,1))+'</g>'+txt(16,48,24,escapeText(o.name.slice(0,15)),'#ffeed3')+txt(16,76,12,escapeText(o.artist.slice(0,18)),'#fff'))
}
const bridge=window.frameElement.shelf
let drafts=[]
try { drafts=JSON.parse(localStorage.mtsRecords||'[]') } catch {}
items=[...bridge.records,...drafts]
items.forEach(mount)
el('collect').onclick=()=>bridge.collect({
 title:songs[index][track], note:albums[index].slice(0,2).reverse().join(' · '),
 photo:items[index-15]?.img
})
function floatNotes(){
const box=el('dust')
if(box.childElementCount>36)return
for(let k=0;k<11;k++){
const f=document.createElement('i')
f.textContent=k%5?'·':k?'♫':'♪'
f.style.cssText='left:'+((k%2?63:16)+21*Math.random())+'%;top:'+(38+34*Math.random())+'%;--dx:'+(Math.random()*84-42)+'px;animation-delay:'+k*.041+'s;font-size:'+(14+Math.random()*17)+'px'
box.append(f);setTimeout(()=>f.remove(),3200)
}}
function tint(i){
if(prevIndex===i)return
let src=items[i-15]?.img
layers[layer].className='';layer=1-layer
layers[layer].style.backgroundImage=src?'url("'+src+'")':'linear-gradient(120deg,#'+albums[i][3]+',#'+albums[i][4]+')'
layers[layer].className='on'
if(prevIndex!==-1)floatNotes()
prevIndex=i
}
function parseShare(s){
let raw=s.match(/https?:\/\/[^\s，。；、【】《》“”"'<>]+/i)?.[0]?.replace(/[)）.,!！]+$/,'')
if(!raw)return null
try{
let u=new URL(raw),h=u.hostname
if(u.username||u.password||u.port)return null
let from=/^(?:[a-z0-9-]+\.)*music\.163\.com$/.test(h)||h==='163cn.tv'?'网易云音乐':/^(?:[a-z0-9-]+\.)*(y|music)\.qq\.com$/.test(h)?'QQ 音乐':''
if(!from)return null
u.protocol='https:'
let title=s.match(/《([^》]+)》/)?.[1],artist=s.match(/分享\s*(.+?)\s*的(?:专辑|歌曲|单曲)/)?.[1]
return {url:u.href,from,title,artist}
}catch{return null}}
const connected=false
function hint(){info.textContent=connected?'粘贴链接后尝试读取公开专辑资料。':'离线模式可识别分享文字，缺少的信息可手填。'}
el('add').onclick=()=>{el('form').reset();imageData=color='';el('sample').style.backgroundImage='';el('sample').textContent='＋ 上传封面';hint();panel.showModal()}
el('cancel').onclick=()=>panel.close()
panel.onclose=()=>{requested++;clearTimeout(timer)}
async function cover(src,id){
let im=new Image();im.src=src;await im.decode();if(id!==requested)return
let c=document.createElement('canvas');c.width=c.height=460
let ctx=c.getContext('2d'),d=Math.min(im.width,im.height)
ctx.drawImage(im,(im.width-d)/2,(im.height-d)/2,d,d,0,0,460,460)
imageData=c.toDataURL('image/jpeg',.87);el('sample').style.backgroundImage='url('+imageData+')';el('sample').textContent=''
ctx.drawImage(c,0,0,1,1)
color=Array.from(ctx.getImageData(0,0,1,1).data.slice(0,3),v=>Math.round(v*.55).toString(16).padStart(2,'0')).join('')
}
el('sample').onclick=()=>el('photo').click()
el('photo').onchange=async e=>{let f=e.target.files[0];if(!f)return
let url=URL.createObjectURL(f);try{await cover(url,requested)}catch{info.textContent='封面读取失败，请换一张图片'}finally{URL.revokeObjectURL(url)}}
el('link').oninput=()=>{
let id=++requested,p=parseShare(el('link').value);clearTimeout(timer)
if(!p){if(el('link').value.trim())info.textContent='请粘贴有效的音乐平台链接';else hint();return}
if(p.title)el('title').value=p.title
if(p.artist)el('artist').value=p.artist
info.textContent=p.from+' · '+(connected?'正在读取专辑资料…':'链接已识别，可补充封面和曲目。')
if(!connected)return
timer=setTimeout(async()=>{
try{
const data=await (await fetch('/meta',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:p.url})})).json()
if(id!==requested)return
if(!data.name)throw Error()
el('title').value=data.name;el('artist').value=data.artist||'';el('year').value=data.year||''
el('list').value=data.tracks.join('\n')
if(data.img&&!imageData)await cover(data.img,id)
if(id===requested)info.textContent='识别到 '+data.tracks.length+' 首，请核对后收藏。'
}catch{if(id===requested)info.textContent='未能读取完整资料，链接可保留，请补充信息。'}
},450)}
el('form').onsubmit=e=>{
e.preventDefault()
let p=parseShare(el('link').value),name=el('title').value.trim()
if(!p&&el('link').value.trim()){info.textContent='请检查链接，或清空链接后手填。';return}
if(!name)return
let o={name,artist:el('artist').value.trim(),year:el('year').value,tracks:el('list').value.split('\n').map(s=>s.trim()).filter(Boolean),img:imageData,color,url:p?.url||''}
let old=items.findIndex(x=>o.url&&x.url===o.url)
if(old<0){try{localStorage.setItem('mtsRecords',JSON.stringify([...drafts,o]))}catch{info.textContent='浏览器无法保存，请检查本地存储空间或权限。';return}
drafts.push(o);items.push(o);mount(o)}
panel.close();pos=goal=old<0?albums.length-1:15+old;show()
view.animate([{transform:'translateY(18px)',opacity:.5},{transform:'none',opacity:1}],{duration:540})
el('toast').textContent=old<0?'已收入唱片架':'这张已收藏，已为你找出';el('toast').hidden=false;clearTimeout(notice);notice=setTimeout(()=>el('toast').hidden=true,2200)}

let pos=bridge.records.length?15+bridge.selected:7,goal=pos,index=pos,hand=null,raf=0,W=960
function show(){
W=Math.min(960,Math.max(390,540*innerWidth/innerHeight))
rack.style.width='min(100vw,'+W/5.4+'dvh)'
tint(wrap(Math.round(pos)));view.innerHTML=shelf(pos,W)
for(let b of rack.querySelectorAll('button'))b.style.left=50+Number(b.value)*Math.min(160,W/2-32)*100/W+'%'
}
function slide(){
raf=0;if(hand||rack.hidden)return
pos+=(goal-pos)*.21
if(Math.abs(goal-pos)<.005)pos=goal
show()
if(pos!==goal)raf=requestAnimationFrame(slide)
}
function go(k){goal=k;if(!raf)raf=requestAnimationFrame(slide)}
const book=document.querySelector('#book'),bar=document.querySelector('#bar')
function drawBook(t=1){book.innerHTML=spread(index,track,t)}
function enter(){
index=wrap(Math.round(pos));goal=pos=Math.round(pos);hand=null;track=remembered[index]??0
view.innerHTML='';rack.hidden=true;book.hidden=false
el('collect').hidden=!!items[index-15]?.saved;let url=items[index-15]?.url;el('origin').hidden=!url;if(url)el('origin').href=url
let begin=performance.now()
function step(ms){if(book.hidden)return
let u=clip((ms-begin)/820);drawBook(u);if(u<1)requestAnimationFrame(step)}
requestAnimationFrame(step)
}
function closeBook(){el('collect').hidden=true;el('origin').hidden=true;book.innerHTML='';book.hidden=true;rack.hidden=false;show()}
function choose(j){if(rack.hidden&&book.hidden&&bridge.records.length>1&&items[index-15]?.saved){index=15+(index-15+(j>track?1:-1)+bridge.records.length)%bridge.records.length;pos=goal=index;tint(index);track=0;drop();return}track=remembered[index]=(j+songs[index].length)%songs[index].length;if(!book.hidden)drawBook();else{paint();stage.animate([{opacity:.75},{opacity:1}],250)}}
function drop(){el('collect').hidden=true;bridge.play(index-15);floatNotes();book.innerHTML='';
book.hidden=true;stage.hidden=bar.hidden=false;openRecord();auto=true;speed=36;nowT=0;paint()
stage.animate([{opacity:.1,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:350})
}
book.onclick=e=>{
let a=e.target.closest('[data-act]')?.dataset.act
if(!a){if(e.target===book||e.target.tagName==='svg'||e.target.getAttribute('width')==='960')closeBook();return}
if(a==='older')return choose(Math.max(0,Math.floor(track/10)*10-10));if(a==='newer')return choose(Math.min(songs[index].length-1,Math.floor(track/10)*10+10));if(a==='close')return closeBook()
if(a==='play')return drop()
if(a[0]==='t')return choose(+a.slice(1))
let k=index+'-'+(a==='album'?'all':a.slice(1))
stars[k]=!stars[k];try{localStorage.mtsStars=JSON.stringify(stars)}catch{}drawBook()
}
back.onclick=()=>{bridge.pause();el("collect").hidden=!!items[index-15]?.saved;stage.innerHTML="";start=null;drag=null;stage.hidden=bar.hidden=true;book.hidden=false;drawBook()}
document.querySelector('#prev').onclick=()=>choose(track-1)
document.querySelector('#next').onclick=()=>choose(track+1)
rack.querySelectorAll('button').forEach(b=>b.onclick=()=>go(goal+Number(b.value)))
view.onpointerdown=e=>{
if(e.button!==0)return
hand={x:e.clientX,p:pos,k:e.target.closest('[data-k]')?.dataset.k,m:false}
view.setPointerCapture(e.pointerId)
}
view.onpointermove=e=>{
if(!hand)return
let dx=e.clientX-hand.x
if(Math.abs(dx)>5)hand.m=true
if(hand.m){pos=hand.p-dx*W/view.getBoundingClientRect().width/98;show()}
}
view.onpointerup=e=>{
if(!hand)return
let {k,m}=hand;hand=null
if(m||k==null)go(Math.round(pos))
else if(+k===Math.round(pos)&&Math.abs(pos-k)<.15)enter()
else go(+k)
}
view.onpointercancel=()=>{hand=null;go(Math.round(pos))}
let wheel=0
rack.onwheel=e=>{e.preventDefault();let dn=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
if(Math.abs(dn)>2&&performance.now()>wheel){go(goal+Math.sign(dn));wheel=performance.now()+220}}
window.onresize=show
const keys=window.onkeydown
window.onkeydown=e=>{
if(panel.open)return
if(e.target.tagName==='BUTTON'&&['Enter','Space'].includes(e.code))return
if(!book.hidden){
if(e.code==='Escape')closeBook()
if(e.code==='ArrowUp'||e.code==='ArrowLeft')choose(track-1)
if(e.code==='ArrowDown'||e.code==='ArrowRight')choose(track+1)
if(e.code==='Enter')drop()
return}
if(!stage.hidden){
if(e.code==='Escape')return back.onclick()
if(e.code==='ArrowLeft')choose(track-1)
if(e.code==='ArrowRight')choose(track+1)
}
if(e.target.tagName==='BUTTON'&&['Enter','Space'].includes(e.code))return
if(rack.hidden)return keys(e)
if(e.code==='ArrowLeft')go(goal-1)
if(e.code==='ArrowRight')go(goal+1)
if(e.code==='Enter')enter()
}
show()
