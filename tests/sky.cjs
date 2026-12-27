// Live smoke test with a public city coordinate, never the device position.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
async function check(){
  const b=await chromium.launch({channel:'chrome',args:['--disable-gpu']})
  try{
    const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,permissions:['geolocation'],geolocation:{latitude:8.76,longitude:78.13}})
    p.setDefaultTimeout(13000)
    p.on('pageerror',e=>console.error(e.message))
    p.on('requestfailed',r=>console.log('Failed',new URL(r.url()).host,r.failure()))
    await p.addInitScript(()=>sessionStorage.setItem('ndk.intro','1'))
    await p.goto('https://nicksondkumar.netlify.app/',{waitUntil:'domcontentloaded',timeout:30000})
    await p.waitForSelector('.autograph')
    await p.waitForTimeout(2700)
    const top=await p.locator('.mastline').boundingBox()
    if(process.env.SHOTS)await p.screenshot({path:'../mobile-top.png',clip:{x:0,y:0,width:390,height:top.height+18}})
    await p.evaluate(()=>scrollTo({top:260,behavior:'instant'}))
    await p.waitForSelector('#mini[data-action=peek]',{timeout:1500})
    await p.tap('.hot.window-view')
    await p.tap('#studio .btn')
    await p.waitForFunction(()=>document.querySelector('.scene').dataset.weather)
    console.log(await p.innerText('#studio [role=status]'))
    await p.tap('.exit')
    await p.tap('.nick')
    await p.waitForSelector('#guide')
    await p.tap('.dismiss')
    for(const width of [320,768,1366]){
      await p.setViewportSize({width,height:820})
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
    }
    console.log('Live weather, peek, touch chat and widths passed')
  } finally {await b.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
