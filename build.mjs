import {build,transform} from 'esbuild'
import sharp from 'sharp'
import {readFileSync as read,writeFileSync as write,readdirSync,mkdirSync,rmSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {clips} from './voices.js'
import {pictures,speechGroups} from './packs.js'
const hash=b=>createHash('sha256').update(b).digest('hex').slice(0,14)
const dir='bundle',files=['/']
mkdirSync(dir,{recursive:true})
function output(ext,b){
 const path=dir+'/'+hash(b)+'.'+ext
 write(path,b);files.push(path)
 return path
}
const previous=new Set(read('index.html','utf8').match(/bundle\/[a-f0-9]{14}\.(js|css|bin)/g))
const names=readdirSync('art').filter(n=>n.endsWith('.webp')).sort().map(n=>n.slice(0,-5))
const high={},mini={}
for(const name of names){
 const data=read('art/'+name+'.webp')
 const resize=(side,quality)=>sharp(data).resize(side,side,{fit:'inside',withoutEnlargement:true}).webp({quality,alphaQuality:80,effort:3}).toBuffer()
 const portrait=['fox-hi','bear','rabbit','fox'].includes(name)
 const bg=['sea','garden','night','orchard','beach','reef','branch'].includes(name)
 const side=name==='logo'?350:name==='sea'?360:bg?196:portrait?140:name.startsWith('isle')?114:60
 mini[name]=await resize(side,name==='logo'?70:portrait?60:42)
 const compressed=await resize(bg?1220:name==='logo'?840:560,bg?78:82)
 high[name]=compressed.length<data.length?compressed:data
}
const manifest={}
function pack(key,entries){
 const b=Buffer.concat(entries.map(e=>e[1]))
 const item=manifest[key]={bytes:b.length,entries:entries.map(([n,d])=>[n,d.length])}
 if(key==='welcome'){
  item.parts=[]
  for(let i=0;i<b.length;i+=60000){
   const chunk=b.subarray(i,i+60000)
   item.parts.push([output('bin',chunk),chunk.length])
  }
 }else item.file=output('bin',b)
 console.log(key,b.length)
}
for(const [key,ids] of Object.entries(speechGroups)){
 const entries=ids.map(id=>['@'+id,Buffer.from(clips[id],'base64')])
 if(key==='welcome')entries.unshift(...Object.entries(mini))
 pack(key,entries)
}
for(const [key,ids] of Object.entries(pictures))pack(key,ids.map(id=>[id,high[id]]))
// Late retries may finish in either order. Only instantiate the winning module.
const code=(await build({entryPoints:['game.js'],bundle:true,minify:true,format:'iife',globalName:'island',target:'safari15',write:false})).outputFiles[0].text
const app=output('js','export function create(){'+code+';return island}')
const css=output('css',(await transform(['island','files','stage','flight','family'].map(f=>read(f+'.css','utf8')).join('\n').replace('url(fonts/', 'url(../fonts/'),{loader:'css',minify:true})).code)
const loader=read('boarding.js','utf8').replace('__JS_SIZE__',read(app).length).replace('__CSS_SIZE__',read(css).length).replace('__HELLO__','data:audio/mpeg;base64,'+clips.hello)
const preload=manifest.welcome.parts.map(([f])=>'<link rel="preload" href="'+f+'" as="fetch" crossorigin>').join('\n')
const html=read('shell.html','utf8').replace('__PRELOAD__',preload).replace('__LOADER__',()=>'(function(){\n'+loader+'\n})()').replaceAll('__APP__',app).replaceAll('__CSS__',css).replace('__PACKS__',()=>JSON.stringify(manifest)).replaceAll('__FOX__','data:image/webp;base64,'+mini['fox-hi'].toString('base64'))
for(const name of ['index','play','start','go'])write(name+'.html',html)
files.push('fonts/fredoka.woff2','audio/island.mp3','credits.html','manifest.webmanifest','apple-touch-icon.png','icon192.png','fonts/OFL.txt')
const template=read('worker.template','utf8')
const version=hash(template+files.map(f=>hash(read(f==='/'?'index.html':f))).join())
write('sw.js',template.replace('__FILES__',JSON.stringify(files)).replace('__VERSION__',version))
for(const f of readdirSync(dir))if(!files.includes(dir+'/'+f)&&!previous.has(dir+'/'+f)&&/^[a-f0-9]{14}\.(js|css|bin)$/.test(f))rmSync(dir+'/'+f)
console.log(version,'startup bytes',html.length+read(app).length+read(css).length+manifest.welcome.bytes)
