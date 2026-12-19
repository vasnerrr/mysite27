const response=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
const bad=error=>response({error},400)
export default {
 async fetch(request,env){
  const url=new URL(request.url)
  if(url.pathname!='/api/requests'){
   if(url.pathname==='/'||url.pathname==='/index.html')return new Response(HOME,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-cache'}})
   return env.ASSETS?env.ASSETS.fetch(request):new Response('Not found',{status:404})
  }
  if(request.method!=='POST')return response({error:'Метод не поддерживается'},405)
  if(request.headers.get('Origin')!==url.origin)return response({error:'Откройте форму на сайте'},403)
  if(+request.headers.get('content-length')>11*1024*1024)return bad('Общий размер вложений не должен превышать 10 МБ.')
  let form
  try{form=await request.formData()}catch{return bad('Не удалось прочитать форму.')}
  const get=k=>String(form.get(k)||'').trim()
  const [name,email,phone,material,installation,comment,estimate]=['name','email','phone','material','installation','comment','estimate'].map(get)
  const dims=['width','height','depth'].map(get)
  if(get('consent')!=='yes'||!name||name.length>100||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||phone.length>30||!/^\d{7,15}$/.test(phone.replace(/\D/g,''))||!material||material.length>90||!['Да','Нет','Нужна консультация'].includes(installation)||comment.length>2000||estimate.length>8000||dims.some(v=>v&&!/^[1-9]\d{0,4}$/.test(v)))return bad('Проверьте контакты и размеры, затем повторите отправку.')
  const files=form.getAll('files')
  if(files.length>5||files.some(f=>!f.size||!f.name||f.name.length>255)||files.reduce((n,f)=>n+f.size,0)>10485760)return bad('Прикрепите до 5 файлов общим размером до 10 МБ.')
  for(const file of files){
   const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer())
   const head=String.fromCharCode(...bytes)
   const ext=file.name.split('.').pop().toLowerCase()
   if(!((['jpg','jpeg'].includes(ext)&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255)||(ext==='png'&&head.startsWith('\x89PNG\r\n\x1a\n'))||(ext==='webp'&&head.startsWith('RIFF')&&head.slice(8)==='WEBP')||(ext==='pdf'&&head.startsWith('%PDF-'))))return bad('Поддерживаются только JPG, PNG, WEBP и PDF.')
  }
  const id=crypto.randomUUID(),saved=[]
  try{
   for(const f of files){
    const key='requests/'+id+'/'+saved.length
    await env.BUCKET.put(key,await f.arrayBuffer(),{httpMetadata:{contentType:'application/octet-stream',contentDisposition:'attachment'}})
    saved.push({key,name:f.name,size:f.size})
   }
   const result=await env.DB.prepare('INSERT INTO requests (id,name,email,phone,dimensions,material,installation,comment,estimate,files,consent) VALUES (?,?,?,?,?,?,?,?,?,?,?)').bind(id,name,email,phone,dims.map(v=>v||'—').join(' × '),material,installation,comment,estimate,JSON.stringify(saved),'2026-12-20').run()
   if(!result.success)throw Error()
   return response({id},201)
  }catch{
   await Promise.allSettled(saved.map(f=>env.BUCKET.delete(f.key)))
   return response({error:'Не удалось сохранить заявку. Повторите попытку позже.'},503)
  }
 }
}
