import {cpSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
mkdirSync('dist/server',{recursive:true})
mkdirSync('dist/.openai',{recursive:true})
cpSync('public','dist/client',{recursive:true})
cpSync('.openai/hosting.json','dist/.openai/hosting.json')
cpSync('drizzle','dist/.openai/drizzle',{recursive:true})
const home=readFileSync('public/index.html','utf8')
writeFileSync('dist/server/index.js','const HOME='+JSON.stringify(home)+';\n'+readFileSync('worker.mjs','utf8'))
