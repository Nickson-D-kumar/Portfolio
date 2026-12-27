const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.LIVE?'https://nicksondkumar.netlify.app/':require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../dist/index.html')).href
async function check(){
  const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu']})
  try{
    for(const width of [1366,390,320]){
      const page=await browser.newPage({viewport:{width,height:790},reducedMotion:'reduce'})
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      await page.goto(url,{waitUntil:'domcontentloaded'})
      const sleeves=new Set()
      for(const name of ['Paper','Dusk','Midnight','Blueprint','Retro','Sketchbook']){
        await page.click('#sky')
        assert.equal(await page.locator('.swatches .look').count(),6)
        assert(await page.locator('#studio').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
        if(name==='Paper'&&process.env.SHOTS)await page.locator('.swatches').screenshot({path:'../looks'+width+'.png'})
        await page.getByRole('button',{name,exact:true}).click()
        assert.equal(await page.getAttribute('#nick-shirt','href'),'#outfit-'+name)
        await page.waitForFunction(()=>document.getAnimations().every(a=>a.transitionProperty!=='stroke' && a.transitionProperty!=='--shirt'))
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
        const sleeve=await page.locator('.nick .standing>path').first().evaluate(el=>getComputedStyle(el).stroke)

        sleeves.add(sleeve)
        assert(await page.locator('#outfit-'+name).count())
        if(process.env.SHOTS&&width===1366){
          await page.locator('.nick').hover()
          await page.locator('.nick').screenshot({path:'../look-'+name+'.png'})
        }
      }
      assert.equal(sleeves.size,6)
      await page.reload({waitUntil:'domcontentloaded'})
      assert.equal(await page.getAttribute('#nick-shirt','href'),'#outfit-Sketchbook')
      await page.click('.nick')
      await page.waitForSelector('#guide')
      assert.deepEqual(errors,[])
      console.log(width,'passed')
      await page.close()
    }
  }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
