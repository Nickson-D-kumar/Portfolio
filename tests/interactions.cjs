const {chromium}=require('playwright'),assert=require('assert')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--disable-gpu']})
try{
for(const width of [390,1366,768,320]){
const p=await b.newPage({viewport:{width,height:800},reducedMotion:'reduce'})
const errors=[]
p.on('pageerror',e=>{console.log(e.message);errors.push(e)})
p.setDefaultTimeout(15000)
await p.route('https://test.invalid/**',route=>{
const path=new URL(route.request().url()).pathname
if(path==='/api/mini-nick')return route.fulfill({json:{answer:'Guided answer'}})
return route.fulfill({path:require('path').join(__dirname,'../dist',decodeURIComponent(path))})
})
await p.addInitScript(()=>sessionStorage.setItem('ndk.intro','1'))
await p.goto('https://test.invalid/index.html')
const click=s=>p.locator(s).first().click()
await click('.hot.keys')
await click('.hot.mug')

await click('#hello .tour-link:last-child')
await p.waitForSelector('#studio[open]')
await click('.exit')
await p.locator('.work-filters button').last().click()
await click('.nick')
await click('#hello .tour-link')
for(const id of ['home','projects','about','skills','awards','contact']){
 await p.waitForSelector('#nick-tour p:text("Guided answer")')
 assert(p.url().endsWith('#'+id))
 if(id==='projects') assert.equal(await p.locator('.work-card:not([hidden])').count(),10)
 await click('#nick-tour button:nth-of-type(2)')
}
assert(!await p.isVisible('#nick-tour'))
await click('.preview-toggle')
await p.waitForSelector('.preview-caption')

await click('.ask-card')
await p.waitForSelector('.follow')
await click('.dismiss')
await click('.work-arrow')
await click('.copy .ask-card')
await p.waitForSelector('.follow')
assert.equal(await p.locator('.work-card .ask-card').count(),10)
assert(!errors.length)
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
console.log(width,'pass')
await p.close()
}
}finally{await b.close()}
})()
