const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
async function check(){
  const handler=(await import('../netlify/functions/leetcode.mjs')).default
  process.env.LEETCODE_USERNAME='sample'
  const original=global.fetch
  let counts={All:52,Easy:30,Medium:21,Hard:1}
  global.fetch=async()=>Response.json({data:{matchedUser:{submitStatsGlobal:{
    acSubmissionNum:Object.entries(counts).map(([difficulty,count])=>({difficulty,count}))
  }}}})
  const payload=await (await handler()).json()
  assert.deepEqual(payload.counts,counts)
  global.fetch=async()=>new Response('',{status:429})
  assert.equal((await (await handler()).json()).available,false)
  global.fetch=original
  const browser=await chromium.launch({channel:'chrome'})
  try{
    for(const width of [390,1366]){
      const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'})
      await page.route('**/*',route=>{
        const url=new URL(route.request().url())
        if(url.pathname==='/api/leetcode')return route.fulfill({json:payload})
        if(url.hostname!=='portfolio.test')return route.abort()
        return route.fulfill({path:path.join(__dirname,'../dist',url.pathname)})
      })
      await page.goto('https://portfolio.test/index.html#awards')
      await page.waitForSelector('.lc-stats:has-text("Easy")')
      assert.equal(await page.innerText('.lc-total'),'52')
      assert.equal(await page.getAttribute('.lc-stats a','href'),'https://leetcode.com/u/sample/')
      await page.locator('#awards .award-open').last().click()
      await page.waitForSelector('dialog .lc-stats')
      assert.match(await page.innerText('dialog .lc-stats'),/Easy 30 · Medium 21 · Hard 1/)
      console.log(width,'passed')
      await page.close()
    }
  }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
