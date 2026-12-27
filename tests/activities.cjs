// Run with Playwright and Chrome installed: node build.mjs && node tests/activities.cjs
const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
const url = require('node:url').pathToFileURL(path.resolve(__dirname,'../dist/index.html')).href

async function verify() {
  const browser = await chromium.launch({channel:'chrome'})
  try {
    for (const width of [1366,390]) {
      const page = await browser.newPage({timezoneId:'Asia/Kolkata',viewport:{width,height:860},reducedMotion:'no-preference'})
      const errors = []
      page.on('pageerror', e=>errors.push(e.message))
      const mini = page.locator('#mini')
      const check = async action => {
        await page.waitForFunction(value => document.querySelector('#mini').dataset.action === value, action, {timeout:6000})
      }
      await page.clock.install({time:new Date('2026-12-26T21:59:50+05:30')})
      await page.addInitScript(()=>sessionStorage.setItem('ndk.intro','1'))
      await page.goto(url,{waitUntil:'domcontentloaded'})
      await check('walk')
      assert.equal(await page.locator('.light').getAttribute('aria-pressed'),'true')
      await page.clock.fastForward(15010)
      await check('coffee')
      await page.clock.fastForward(15010)
      await check('music')
      await page.clock.fastForward(30010)
      await check('sleep')
      await page.mouse.move(10,10)
      for(const [id,action] of [['skills','juggle'],['awards','trophy'],['contact','write'],['skills','juggle']]){
        await page.locator('#'+id).evaluate(el=>el.scrollIntoView({behavior:'instant'}))
        await check(action)
      }
      await page.evaluate(()=>document.querySelector('nav a[href="#projects"]').click())
      await check('demo')
      assert.equal(await mini.locator('.demo-screen image').count(),3)
      await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
      await check('sleep')
      await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
      await page.waitForFunction(()=>!document.querySelector('#mini').dataset.action)
      await page.evaluate(()=>{
        Object.defineProperty(document,'hidden',{value:true,configurable:true})
        document.dispatchEvent(new Event('visibilitychange'))
      })
      await check('sleep')
      await page.clock.fastForward(65000)
      assert.equal(await mini.getAttribute('data-action'),'sleep')
      await page.evaluate(()=>{
        delete document.hidden
        document.dispatchEvent(new Event('visibilitychange'))
      })
      await page.waitForFunction(()=>!document.querySelector('#mini').dataset.action)
      await page.goto(url+'#awards')
      await page.reload()
      await check('trophy')
      await page.emulateMedia({reducedMotion:'reduce'})
      await page.clock.fastForward(31000)
      assert.equal(await mini.getAttribute('data-action'),null)
      assert.deepEqual(errors,[])
      console.log(width,'passed')
      await page.close()
    }
  } finally { await browser.close() }
}
verify().catch(error=>{console.error(error);process.exitCode=1})
