import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync,existsSync,mkdirSync,writeFileSync,unlinkSync} from 'node:fs'
import {extname} from 'node:path'
import worker from './worker.mjs'
const dir='.local-data/'
mkdirSync(dir+'requests',{recursive:true})
const db=new DatabaseSync(dir+'inbox.sqlite')
if(!db.prepare("SELECT 1 FROM sqlite_master WHERE name='requests'").get())db.exec(readFileSync('drizzle/0000_requests.sql','utf8'))
const env={DB:{prepare:sql=>({bind:(...args)=>({run:()=>({success:db.prepare(sql).run(...args).changes===1})})})},BUCKET:{
 put(key,data){mkdirSync(dir+key.slice(0,key.lastIndexOf('/')),{recursive:true});writeFileSync(dir+key,new Uint8Array(data))},
 delete(key){unlinkSync(dir+key)}
}}
const host='http://127.0.0.1:8782'
createServer(async(req,res)=>{
 try{
 const url=new URL(req.url,host)
 if(url.pathname==='/api/requests'){
 const body=[];for await(const chunk of req)body.push(chunk)
 const result=await worker.fetch(new Request(url,{method:req.method,headers:req.headers,body:req.method==='POST'?Buffer.concat(body):undefined}),env)
 res.writeHead(result.status,Object.fromEntries(result.headers));res.end(await result.text());return
 }
 const file='public/'+(url.pathname.slice(1)||'index.html')
 if(!/^public\/[a-zA-Z0-9_.-]+$/.test(file)||!existsSync(file)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css','.jpg':'image/jpeg','.ttf':'font/ttf','.webp':'image/webp'})[extname(file)]||'application/octet-stream')
 res.end(readFileSync(file))
 }catch{res.writeHead(500);res.end()}
}).listen(8782,'127.0.0.1',()=>console.log(host))

