let remember=false
const reduce=matchMedia("(prefers-reduced-motion: reduce)")
const $=q=>document.querySelector(q)
const items=[
 ['Кухни',49000,'пог. м','Фасады из МДФ под эмалью, шпона или массива. Укажите общую длину кухонного ряда вдоль стен.','Кухня с островом'],
 ['Шкафы',65000,'','Встроенные, распашные и купе. Укажите размеры ниши и желаемое наполнение в пожеланиях.','Шкаф для спальни'],
 ['Гардеробные',42000,'пог. м','Укажите суммарную длину секций. Полки, штанги и выдвижные системы подбираются по проекту.','Гардеробная'],
 ['Стеновые панели',3900,'м²','МДФ, шпон, массив или рейки. Укажите площадь стены без окон и проёмов.','Панели в гостиной']
]
const money=n=>Math.round(n).toLocaleString('ru-RU')+' ₽'
let index=0
const menu=$('.burger')
function toggleMenu(val){menu.setAttribute('aria-expanded',val);$('nav').classList.toggle('open',val)}
menu.onclick=()=>toggleMenu(!$('#nav').classList.contains('open'))
const light=$('#switch')
light.onclick=()=>{let on=$('.hero').classList.toggle('on');light.setAttribute('aria-pressed',on)}
const dots=[...document.querySelectorAll('.spot')],tip=$('#tip')
function hide(){tip.hidden=true;dots.forEach(b=>b.setAttribute('aria-expanded',false))}
document.addEventListener('click',e=>{
 if(e.target!==menu)toggleMenu(false)
 let i=dots.indexOf(e.target),active=e.target.getAttribute('aria-expanded')==='true'
 hide()
 if(i<0||active)return
 e.target.setAttribute('aria-expanded',true)
 tip.innerHTML='<b>'+e.target.getAttribute('aria-label')+'</b>'+['Вертикальные рейки добавляют объём. Для гладкой поверхности можно выбрать шпон.','Высоту полки можно подобрать под книги, приставку или проигрыватель.','Глубину ящиков и тип направляющих подберём под вес и размер вещей.'][i]
 tip.style.left=[24,57,77][i]+'%'
 tip.hidden=false
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){hide();toggleMenu(false)}})
const kind=$('#kind'),size=$('#size'),modal=$('dialog')
const copy=['Подгоним высоту рабочей поверхности под ваш рост, оставим место для техники и продумаем хранение в углах.','Используем всю высоту ниши. Разделим шкаф на секции для длинной одежды, обуви и сезонных вещей.','Подберём высоту штанг, глубину полок и количество ящиков под ваш гардероб.','Подберём ритм реек под ширину стены и оставим доступ к проводам за телевизором.']
function choose(i){
 index=i
 if(remember)storeKind(i)
 const [name,rate,unit]=items[i]
 $('#name').textContent=name
 $('#about').textContent=copy[i]
 $('#room').src=i+'.jpg'
 $('#room').alt=name
 $('#rate').textContent='от '+money(rate)+(unit?' / '+unit:'')
 Array.from($('#tabs').children).forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
 if(!reduce.matches) $('.preview').animate([{opacity:.6},{opacity:1}],{duration:300})
}
items.forEach(([name],i)=>{
 kind.add(new Option(name,i))
 const b=document.createElement('button')
 b.textContent=name;b.onclick=()=>choose(i);$('#tabs').append(b)
})
const slider=$('#slider'), basket=[],values=[3,1,3,8],units=['пог. м','шт.','пог. м','м²']
let draft=true
function selectType(i){
 kind.value=i
 size.value=values[i]
 size.step=i===1?1:.01
 size.min=i===1?1:.1
 slider.step=i===1?1:.1
 slider.min=size.min
 slider.max=[12,10,15,60][i]
 $('#unit').textContent=['Длина кухни, м','Количество шкафов, шт.','Длина секций, м','Площадь стены, м²'][i]
 $('#desc').textContent=items[i][3].split('Укажите')[0]
 draft=true
 calculate()
}
function current(){
 const i=+kind.value,n=size.valueAsNumber
 return {title:items[i][0],details:n.toLocaleString('ru')+' '+units[i]+' × '+money(items[i][1]),sum:Math.round(n*items[i][1])}
}
function entries(){return draft&&size.validity.valid?[...basket,current()]:basket}
function calculate(){
 const ok=size.validity.valid,i=+kind.value
 if(ok){values[i]=size.valueAsNumber;slider.max=Math.max([12,10,15,60][i],values[i]);slider.value=size.value}
 $('#basis').textContent=ok?current().details+' = '+money(current().sum):i===1?'Введите целое число от 1 до 999.':'Введите число от 0,1 до 999, не более двух знаков после запятой.'
 $('#add').disabled=!ok
 $('#add').textContent=!draft&&basket.some(r=>r.title===current().title&&r.sum===current().sum)?'Добавить ещё такую же':'Добавить в смету'
 const rows=entries()
 $('#price').textContent=ok?'от '+money(rows.reduce((a,v)=>a+v.sum,0)):'Проверьте размер'
 $('#email').disabled=!ok
 $('#lines').replaceChildren()
 rows.forEach((r,k)=>{
  const el=document.createElement('div')
  el.innerHTML='<div><b>'+r.title+(k===basket.length?' · в расчёте':'')+'</b><br>'+r.details+'</div><b>'+money(r.sum)+'</b>'
  if(k<basket.length||basket.length){
   const del=document.createElement('button')
   del.textContent='×';del.setAttribute('aria-label','Удалить позицию '+(k+1))
   del.onclick=()=>{if(k===basket.length)draft=false;else basket.splice(k,1);calculate()}
   el.append(del)
  }
  $('#lines').append(el)
 })
 if(!rows.length){
  $('#price').textContent=ok?'0 ₽':'Проверьте размер'
  $('#add').textContent='Добавить в смету'
  $('#email').disabled=true
  $('#lines').textContent='Смета пуста. Добавьте выбранную позицию или измените размер.'
  return
 }
 $('#lines').insertAdjacentHTML('beforeend','<small>'+(draft?'Текущая позиция уже учтена в сумме. Сохраните её кнопкой «Добавить в смету», чтобы посчитать ещё одну.':'Выберите другую категорию или измените размер, чтобы добавить позицию.')+'</small>')
}
function update(v){size.value=v;draft=true;calculate()}
$('#minus').onclick=()=>update(Math.max(+size.min,Math.round((+size.value-(+kind.value===1?1:.1))*100)/100))
$('#plus').onclick=()=>update(Math.min(999,Math.round((+size.value+(+kind.value===1?1:.1))*100)/100))
size.oninput=()=>{draft=true;calculate()}
slider.oninput=()=>update(slider.value)
kind.onchange=()=>{choose(+kind.value);selectType(index)}
$('#add').onclick=()=>{basket.push(current());draft=false;calculate()}
choose(0);selectType(0)
document.querySelectorAll('[data-calc]').forEach(b=>b.onclick=()=>{
 if(index!==+kind.value)selectType(index)
 $('#estimate').scrollIntoView({block:'start'})
})
function summary(){return entries().map(r=>r.title+' • '+r.details+' = '+money(r.sum)).join('\n')+'\nИтого '+$('#price').textContent}
const form=$('#request form'),files=[],attach=$('#attach'),send=$('#send'),hint=$('#hint')
function openRequest(){
 $('#summary').textContent=summary()
 $('#title').hidden=false;form.hidden=false;$('#sent').hidden=true
 modal.showModal();modal.scrollTop=0
}
$('#email').onclick=openRequest
$('#close').onclick=$('#sent button').onclick=()=>modal.close()
function fileList(){
 $('#filelist').replaceChildren()
 files.forEach((f,i)=>{
  const row=document.createElement('div'),button=document.createElement('button')
  button.type='button';button.textContent='Удалить';button.setAttribute('aria-label','Удалить '+f.name)
  button.onclick=()=>{files.splice(i,1);hint.textContent='';fileList()}
  row.append(f.name+' · '+Math.ceil(f.size/1024)+' КБ ',button);$('#filelist').append(row)
 })
}
attach.onchange=()=>{
 const all=files.concat([...attach.files]);attach.value=''
 if(all.length>5||all.reduce((n,f)=>n+f.size,0)>10485760||all.some(f=>!f.size||!/[.](jpe?g|png|webp|pdf)$/i.test(f.name))){
 hint.textContent='Файлы не добавлены. Проверьте формат, количество и размер.';return
 }
 files.splice(0,files.length,...all);hint.textContent='';fileList()
}
form.onsubmit=async e=>{
 e.preventDefault()
 if(send.disabled)return
 const data=new FormData(form)
 if(!/^\d{7,15}$/.test(data.get('phone').replace(/\D/g,''))){hint.textContent='Проверьте номер телефона.';return}
 data.set('estimate',$('#summary').textContent)
 files.forEach(f=>data.append('files',f))
 send.disabled=true;send.textContent='Отправляем…';hint.textContent=''
 try{
  const res=await fetch('/api/requests',{method:'POST',body:data})
  const out=await res.json()
  if(res.status!==201||!out.id){hint.textContent=out.error||'Заявка не отправлена. Повторите попытку.';return}
  form.reset();files.length=0;fileList()
  $('#title').hidden=true;form.hidden=true;$('#sent').hidden=false
  $('#sent p').textContent='Номер заявки · '+out.id.slice(0,8).toUpperCase()
  modal.scrollTop=0;$('#sent button').focus()
 }catch{hint.textContent='Отправку не удалось подтвердить. Проверьте подключение и повторите попытку.'}
 finally{send.disabled=false;send.textContent='Отправить заявку'}
}


const assembly=$('#assembly'),ctx=$('canvas').getContext('2d'),clamp=x=>Math.min(1,Math.max(0,x))
const stages=['Основание и опоры','Корпус и перегородки','Фасады и ящики','Фурнитура и декор']
stages.forEach((name,i)=>{
 const b=document.createElement('button')
 b.textContent=name
 b.onclick=()=>window.scrollTo({top:scrollY+assembly.getBoundingClientRect().top+(assembly.offsetHeight-innerHeight)*[.19,.52,.78,1][i]})
 $('#steps').append(b)
})
const oak=['#ffd79e','#bc7340','#da9457','#a45d34'], lilac=['#faf0ff','#8a65c0','#e1c6ff','#b698eb']
function draw(t){
 const c=ctx
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,780,570)
 const progress=(a,b)=>{let q=clamp((t-a)/(b-a));return q*q*(3-2*q)}
 const project=(x,y,z)=>[x+.43*z,y+.084*x-.315*z]
 function polygon(pts,fill){
 c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()
 c.fillStyle=fill;c.fill();c.strokeStyle='rgba(64,22,6,.17)';c.lineWidth=.65;c.stroke()
 }
 function box(x,y,z,w,h,d,pal=oak){
 const [a,b,f,g]=pal,pt=(u,v,l)=>project(x+u,y+v,z+l)
 const top=pt(0,0,0),right=pt(w,0,0),bottom=pt(0,h,0),br=pt(w,h,0)
 polygon([right,pt(w,0,d),pt(w,h,d),br],b)
 polygon([top,pt(0,0,d),pt(w,0,d),right],a)
 const gr=c.createLinearGradient(...top,...br);gr.addColorStop(0,f);gr.addColorStop(1,g)
 polygon([top,right,br,bottom],gr)
 }
 const shadow=c.createRadialGradient(0,0,10,0,0,325)
 shadow.addColorStop(0,'#33136d69');shadow.addColorStop(1,'#36125400')
 c.save();c.translate(390,468);c.rotate(.075);c.scale(1,.22);c.fillStyle=shadow;c.fillRect(-345,-345,690,690);c.restore()
 const leg=1-progress(0,.16)
 for(let z of [120,16])for(let x of [106,552])box(x+(x<300?-35:35)*leg,411+leg*45,z,35,53,34)
 box(73,393-leg*46,0,530,18,166)
 const back=1-progress(.16,.31)
 box(74,202-115*back,155+65*back,528,191,10,['#e9a465','#78421c','#865027','#45281a'])
 const side=1-progress(.22,.4)
 for(let x of [73,586])box(x+(x<300?-63:67)*side,202-40*side,0,17,191,160)
 for(let x of [300,440])box(x,202-118*side,4,13,191,150)
 const roof=1-progress(.32,.52)
 box(73,183-roof*143,0,530,19,166)
 const front=1-progress(.5,.69)
 c.globalAlpha=progress(.53,.59)
 for(let i=0;i<22;i++){
 let x=90+i*9.5
 box(x-14*front,203,-16-155*front,9.3,189,16,['#ffe5bd','#a36231','#f8c589','#b26d37'])
 }
 for(let i=1;i>=0;i--){
 const pull=1-progress(.55+i*.06,.73+i*.06)
 const z=-13-180*pull
 if(pull>.01)box(456,211+i*95,z+15,126,79,Math.min(140,pull*180))
 box(454,203+i*95,z,131,93,15,lilac)
 const q=1-progress(.76,.87)
 if(t>.76){
 const [x,y]=project(520,249+i*95,z-9-65*q)
 const metal=c.createRadialGradient(x-3,y-5,1,x,y,11)
 metal.addColorStop(0,'white');metal.addColorStop(.35,'#c1b9cd');metal.addColorStop(.65,'#443c52');metal.addColorStop(1,'#fff')
 c.beginPath();c.arc(x,y,10,0,Math.PI*2);c.fillStyle=metal;c.fill()
 }
 }
 c.globalAlpha=progress(.8,.92)
 const lift=1-progress(.81,.98)
 ;['#408d66','#ff6856','#ffa000'].forEach((color,i)=>box(320+i*3,371-i*22,10-145*lift,85-i*5,21,58,[color,color,color,'#ffdaa2']))
 const [lx,ly]=project(167,183-95*lift,76)
 const orange=c.createLinearGradient(lx-58,0,lx+58,0)
 ;['#da3600','#ff7316','#ffb049','#ef4d00'].forEach((s,i)=>orange.addColorStop(i/3,s))
 c.fillStyle=orange;c.beginPath();c.ellipse(lx,ly,32,9,0,0,Math.PI*2);c.fill()
 c.beginPath();c.moveTo(lx-27,ly);c.quadraticCurveTo(lx-8,ly-21,lx-11,ly-59);c.lineTo(lx+11,ly-59);c.quadraticCurveTo(lx+8,ly-21,lx+27,ly);c.fill()
 c.beginPath();c.arc(lx,ly-53,60,Math.PI,Math.PI*2);c.fill()
 c.globalAlpha=1
}
let ticking=false,prev=-1
function render(){
 ticking=false
 const r=assembly.getBoundingClientRect()
 const t=reduce.matches||assembly.offsetHeight<=innerHeight?1:clamp(-r.top/(assembly.offsetHeight-innerHeight))
 if(prev===t)return
 prev=t;draw(t)
 $('#meter i').style.transform='scaleX('+t+')'
 const phase=t<.205?0:t<.53?1:t<.8?2:3
 Array.from($('#steps').children).forEach((b,i)=>b.classList.toggle('active',phase===i))
}
function enqueue(){if(!ticking){requestAnimationFrame(render);ticking=true}}
addEventListener('scroll',enqueue,{passive:true});addEventListener('resize',enqueue);reduce.addEventListener('change',enqueue);render()
const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(isIntersecting){target.classList.add('visible');observer.unobserve(target)}
}),{threshold:.08})
document.querySelectorAll('main h2:not(.sticky h2),#tabs,.preview,.inputs,.total,#process>div:first-child,article,details,footer').forEach(e=>{e.classList.add('appear');observer.observe(e)})

const drawings=[
'M12 30h40v16H12z M20 30v9m8-9v5m8-5v9m8-9v5',
'M19 12h22l7 8v32H19z M28 26h12m-12 8h12m-12 8h7',
'M12 22l20-10 20 10-20 11z M12 22v21l20 10 20-10V22M32 33v20',
'M9 19h29v24H9z M38 27h9l8 9v7H38 M24 44a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M50 44a5 5 0 1 1-10 0 5 5 0 1 1 10 0'
]
document.querySelectorAll('article').forEach((el,i)=>el.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="1" y="1" width="62" height="62" rx="20" fill="'+['#6f48eb','#ff9900','#e6dbff','#ffcc37'][i]+'"/><path d="'+drawings[i]+'" fill="none" stroke="'+(i<2?'white':'#392058')+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'))

const projects=[
 ['Квартира в Welton Park','Кухня и гостиная','Москва',['m70','73','m71','m73','74'],0,'Квартиры|Кухни|Гостиные'],
 ['Коттедж в Балашихе','ТВ-зона, лестница и встроенные шкафы','Московская область',['n650','n654','n652','n653','n651'],1,'Дома|Гостиные|Шкафы'],
 ['Ресторан «Нобилис»','Барная стойка и отделка деревом','Ресторан',['n750','n752','n751','n754','n753'],3,'Для бизнеса'],
 ['Квартира в Нижнем Новгороде','Кухня, гостиная и шкафы','Нижний Новгород',['65','m64','64','m61','62'],0,'Квартиры|Кухни|Гостиные|Шкафы'],
 ['Особняк в Солослово','Спальня и столярные изделия','Московская область',['m53','m54','54','55','52'],1,'Дома|Шкафы'],
 ['Квартира в Казарменном переулке','Библиотека, кабинет и спальня','Москва',['n782','n780','n781','n783','n784'],1,'Квартиры|Шкафы|Гостиные'],
 ['Ресторан Relax','Барная стойка и обеденная зона','Ресторан',['n762','n763','n760','n764','n761'],3,'Для бизнеса'],
 ['Кафе «Кофе-Тун»','Столы и скамьи с резным декором','Кафе',['n712','n710','n711','n713','n714'],3,'Для бизнеса'],
 ['Фитнес-центр World Class','Шкафчики и скамьи для раздевалок','Фитнес-центр',['n820','n821','n822','n823','n824'],1,'Для бизнеса|Шкафы']
]
const src=code=>'project-'+code+'.webp'
const viewer=$('#viewer'),info=$('#info')
let selected=0,frame=0
function display(k){
 const [title,detail,place,pics]=projects[selected]
 frame=(k+pics.length)%pics.length
 $('#large').src=src(pics[frame])
 $('#large').alt=title+' — фото '+(frame+1)
 $('#number').textContent=(frame+1)+' / '+pics.length
 $('#projectName').textContent=title
 $('#material').textContent=detail+' · '+place
 Array.from($('#thumbs').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===frame))
}
const filters=['Все','Кухни','Шкафы','Гостиные','Квартиры','Дома','Для бизнеса']
filters.forEach((name,i)=>{
 const b=document.createElement('button')
 b.textContent=name;b.setAttribute('aria-pressed',i===0)
 b.onclick=()=>{
  Array.from($('#filters').children).forEach(btn=>btn.setAttribute('aria-pressed',btn===b))
  Array.from($('.gallery').children).forEach((card,k)=>card.hidden=!!i&&!projects[k][5].split('|').includes(name))
 }
 $('#filters').append(b)
})
projects.forEach(([title,detail,place,pics],i)=>{
 const card=document.createElement('button')
 card.innerHTML='<div><img loading="lazy" src="'+src(pics[0])+'" alt=""><span>5 фото</span></div><h3>'+title+'</h3><small>'+detail+'</small>'
 card.onclick=()=>{
  selected=i
  $('#thumbs').replaceChildren()
  pics.forEach((p,n)=>{
   const b=document.createElement('button')
   b.innerHTML='<img alt="Фото '+(n+1)+'" src="'+src(p)+'">'
   b.onclick=()=>display(n)
   $('#thumbs').append(b)
  })
  display(0);viewer.showModal();viewer.scrollTop=0
 }
 $('.gallery').append(card)
 observer.observe(card);card.classList.add('appear')
})
$('#forward').onclick=()=>display(frame+1)
$('#back').onclick=()=>display(frame-1)
viewer.onkeydown=e=>{if(e.key==='ArrowLeft')display(frame-1);if(e.key==='ArrowRight')display(frame+1)}
let startX,startY
$('#large').ontouchstart=e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY}
$('#large').ontouchend=e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-startY))display(frame-Math.sign(dx))}
$('#similar').onclick=()=>{
 const p=projects[selected],note='Ориентир — '+p[0]+', фото '+(frame+1)+'.'
 viewer.close()
 
 openRequest()
 $('#summary').textContent=note;$('.quote').open=true
}
document.querySelectorAll('.dismiss').forEach(b=>b.onclick=()=>b.closest('dialog').close())
document.querySelectorAll('[data-type]').forEach(a=>a.onclick=()=>choose(+a.dataset.type))
const local=location.protocol==='file:',day=86400000
function readSetting(key){
 try{
 const v=JSON.parse(localStorage.getItem(key))
 if(v&&v.until>Date.now())return v.value
 localStorage.removeItem(key)
 }catch{}
 return null
}
function persist(key,value,days){
 try{if(days)localStorage.setItem(key,JSON.stringify({value,until:Date.now()+day*days}));else localStorage.removeItem(key)}catch{}
}
function storeKind(i){
 if(local){persist('vn_kind',i,remember?90:0);return}
 try{document.cookie='vn_kind='+i+'; Path=/; SameSite=Lax; Max-Age='+(remember?7776000:0)+(location.protocol==='https:'?'; Secure':'')}catch{}
}
let preference=readSetting('vn_choice')
remember=preference==='yes'
if(remember){
 let saved=null
 try{saved=local?readSetting('vn_kind'):document.cookie.match(/(?:^|; *)vn_kind=([0-3])(?:;|$)/)?.[1]}catch{}
 if(saved!=null&&items[saved]){choose(+saved);selectType(+saved)}
}else storeKind(0)
$('#notice').hidden=!!preference
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-info],[data-choice]')
 if(!b)return
 if(b.dataset.choice){
  preference=b.dataset.choice;remember=preference==='yes'
  persist('vn_choice',preference,180);storeKind(index)
  $('#notice').hidden=true
  info.close()
  return
 }
 const id=b.dataset.info
 $('#infoTitle').textContent=id==='cookies'?'Файлы cookie':b.textContent
 $('#content').replaceChildren($('#'+id).content.cloneNode(true))
 if(id==='cookies')$('#choiceState').textContent=remember?'Запоминание включено.':'Запоминание выключено.'
 if(!info.open)info.showModal()
 info.scrollTop=0
})
