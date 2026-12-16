import {build} from 'esbuild'
import fs from 'node:fs'
const read=path=>fs.readFileSync(path,'utf8')
const pack=await build({entryPoints:['app.js'],minify:true,bundle:true,write:false,format:'iife',target:['es2020'],legalComments:'inline',define:{TESTMODE:process.argv.includes('--test')?'true':'false'}})
const js=pack.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
const license='<!--\nThree.js\n'+read('node_modules/three/LICENSE')+'\n-->'
const file=read('index.html').replace('/*STYLES*/',()=>read('style.css')).replace('/*GAME*/',()=>js).replace('</html>',()=>license+'</html>')
fs.writeFileSync(process.argv.includes('--test')?'debug.html':'TidalIsles-1.0.html',file)
