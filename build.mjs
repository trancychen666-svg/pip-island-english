// npm install --no-save esbuild sharp && node build.mjs
import {build,transform} from 'esbuild'
import sharp from 'sharp'
import {readFileSync as read, writeFileSync as write, readdirSync, mkdirSync, rmSync} from 'node:fs'
import {createHash} from 'node:crypto'
const hash=b=>createHash('sha256').update(b).digest('hex').slice(0,14)
const dir='bundle'
mkdirSync(dir,{recursive:true})
const output=(name,b)=>{
 const path=dir+'/'+hash(b)+'.'+name
 write(path,b)
 return path
}
// Keep the last shell's assets while the Pages CDN rolls out a new version.
const previous=new Set(read('index.html','utf8').match(/bundle\/[a-f0-9]{14}\.(js|css|bin)/g))
const list=[],chunks=[]
for(const file of readdirSync('art').filter(n=>n.endsWith('.webp')).sort()){
 const data=read('art/'+file),size=await sharp(data).metadata()
 const side=size.hasAlpha?file==='logo.webp'?840:560:1220
 const compressed=await sharp(data).resize(side,side,{fit:'inside',withoutEnlargement:true}).webp({quality:size.hasAlpha?81:78,effort:5}).toBuffer()
 const b=compressed.length<data.length?compressed:data
 list.push([file.slice(0,-5),b.length]);chunks.push(b)
}
const pack=Buffer.concat(chunks)
const images=output('bin',pack)
const app=output('js',(await build({entryPoints:['game.js'],bundle:true,minify:true,format:'esm',target:'safari15',write:false})).outputFiles[0].contents)
const css=output('css',(await transform(['island','files','stage','flight','family'].map(f=>read(f+'.css','utf8')).join('\n').replace('url(fonts/', 'url(../fonts/'),{loader:'css',minify:true})).code)
const html=read('shell.html','utf8').replaceAll('__APP__',app).replaceAll('__ART__',images).replaceAll('__CSS__',css).replace('__LIST__',JSON.stringify(list)).replace('__SIZE__',pack.length)
write('index.html',html)
// The previous cache-first worker never intercepted this path. Both URLs share saves.
write('play.html',html)
const files=['/',app,images,css,'fonts/fredoka.woff2','audio/island.mp3','credits.html','manifest.webmanifest','art/fox-hi.webp','apple-touch-icon.png','icon192.png','fonts/OFL.txt']
const template=read('worker.template','utf8')
const version=hash(template+files.map(f=>hash(read(f==='/'?'index.html':f))).join())
write('sw.js',template.replace('__FILES__',JSON.stringify(files)).replace('__VERSION__',version))
for(const f of readdirSync(dir))if(!files.includes(dir+'/'+f)&&!previous.has(dir+'/'+f)&&/^[a-f0-9]{14}\.(js|css|bin)$/.test(f))rmSync(dir+'/'+f)
console.log(version,images,pack.length,app,css)
