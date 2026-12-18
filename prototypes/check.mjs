import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.env.PREVIEW||'.'
const server=createServer((req,res)=>{
 const f=req.url.slice(1)
 if(!/^[A-Za-z.-]+$/.test(f)||!existsSync(dir+'/'+f)) return res.writeHead(404).end()
 res.setHeader('Content-Type',f.endsWith('.css')?'text/css':f.endsWith('.png')?'image/png':'text/html')
 res.end(readFileSync(dir+'/'+f))
}).listen(0,'127.0.0.1')
const b=await chromium.launch({executablePath:'/usr/bin/chromium'})
const url='http://127.0.0.1:'+server.address().port+'/'
try{
const p=await b.newPage()
const external=[]
await p.route('**/*',r=>{if(r.request().url().startsWith(url))return r.continue();external.push(r.request().url());return r.abort()})
try{await p.goto('file://'+(process.env.PREVIEW||process.env.PWD)+'/index.html')}catch(e){console.log(e.message.split('\n')[0])}
for(const w of [1440,390,360]){
 await p.setViewportSize({width:w,height:w===1440?960:844})
 for(const x of ['A','B','C','index']){
 await p.goto(url+x+'.html')
 await p.evaluate(readFileSync('../node_modules/axe-core/axe.min.js','utf8'))
 const issues=await p.evaluate(async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target]))
 const size=await p.evaluate(()=>[document.documentElement.scrollWidth,...[...document.querySelectorAll('a,summary')].filter(e=>e.offsetWidth).map(e=>e.offsetHeight)])
 console.log(w,x,JSON.stringify(issues),size)
 assert.deepEqual(issues,[])
 assert.ok(size[0]<=w && size.slice(1).every(h=>h>=44))
 if(x!=='index'&&w!==360&&!process.env.PREVIEW) await p.screenshot({path:x+(w===1440?'-desktop':'-mobile')+'.png',fullPage:true})
 for(let i=1;i<size.length;i++){
 await p.keyboard.press('Tab')
 assert.ok(await p.evaluate(()=>document.activeElement.matches('a,summary')&&getComputedStyle(document.activeElement).outlineWidth==='3px'))
 if(await p.evaluate(()=>document.activeElement.matches('summary'))){
 const state=await p.locator('details').evaluate(e=>e.open)
 await p.keyboard.press('Enter')
 assert.notEqual(await p.locator('details').evaluate(e=>e.open),state)
 }
 }
 if(x==='index')for(let i=0;i<3;i++){await p.locator('.choices a').nth(i).click();assert.equal(p.url(),url+'ABC'[i]+'.html');await p.goto(url+'index.html')}
 }
}
assert.deepEqual(external,[])
}finally{await b.close();server.close()}
