const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')

async function run(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    for(const width of [1366,390]){
      const page=await browser.newPage({viewport:{width,height:820}})
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      let status=500
      await page.route('https://portfolio.test/**',route=>{
        if(route.request().method()==='POST')return route.fulfill({status,body:'test'})
        const file=decodeURIComponent(new URL(route.request().url()).pathname)
        return route.fulfill({path:path.join(__dirname,'../dist',file)})
      })
      await page.addInitScript(()=>sessionStorage.setItem('ndk.intro','1'))
      await page.goto('https://portfolio.test/index.html#contact')
      const submit=async()=>{
        await page.fill('#Name','Test')
        await page.fill('#Email','test@example.com')
        await page.fill('#Message','Test only')
        await page.click('.cf-submit')
        await page.waitForSelector('.cf-submit:enabled')
      }
      await submit()
      assert.equal(await page.inputValue('#Message'),'Test only')
      assert.equal(await page.locator('.flight').count(),0)
      await page.evaluate(()=>{
        window.flightPoints=[]
        const track=()=>{
          const rider=document.querySelector('#mini.gliding') && document.querySelector('.flight .passenger')
          if(rider)window.flightPoints.push(rider.getBoundingClientRect().x)
          requestAnimationFrame(track)
        }
        track()
      })
      status=200
      await submit()
      await page.waitForSelector('.gliding',{state:'attached',timeout:5000})
      await page.waitForSelector('.flight',{state:'detached',timeout:9500})
      const points=await page.evaluate(()=>window.flightPoints)
      console.log('Flight range',Math.min(...points),Math.max(...points))
      assert(Math.min(...points)<width*.35 && Math.max(...points)>width*.65)
      assert(await page.locator('.nick').isVisible())
      assert.equal(await page.inputValue('#Message'),'')
      await page.emulateMedia({reducedMotion:'reduce'})
      await submit()
      assert.equal(await page.locator('.flight').count(),0)
      assert.deepEqual(errors,[])
      console.log(width,'passed')
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
