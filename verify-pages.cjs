const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const base = 'https://nexco.test'
async function run() {
  const browser = await chromium.launch({channel:'chrome',headless:true})
  try {
    const page = await browser.newPage({viewport:{width:1360,height:910}, deviceScaleFactor:0.65,reducedMotion:'reduce'})
    page.setDefaultTimeout(8000)
    await page.addInitScript(()=>{
      window.addEventListener('pagereveal', e=>{
        window.pageTransition = e.viewTransition ? 'started' : 'off'
        if(e.viewTransition)e.viewTransition.finished.then(()=>window.pageTransition='finished')
      })
    })
    const errors = []
    page.on('pageerror', e=>errors.push(e.message))
    await page.route('**/*', async route=>{
      const url = new URL(route.request().url())
      if(url.origin!==base||url.pathname.startsWith('/api/'))return route.fulfill({status:503,body:'Offline'})
      const file = path.join('dist',url.pathname==='/'?'index.html':url.pathname==='/projects'?'projects.html':url.pathname)
      if(!fs.existsSync(file))return route.fulfill({status:404})
      await route.fulfill({path:file})
    })
    const open = async url=>{
      await page.goto(base+url)
      await page.locator('h1').waitFor()
      await page.evaluate(()=>document.fonts.ready)
    }
    const capture = async name=>{
      await page.evaluate(async()=>Promise.all([...document.images].filter(i=>i.getBoundingClientRect().top<innerHeight&&i.offsetWidth).map(i=>i.decode().catch(()=>{}))))
      const encoded=(await page.screenshot({type:'jpeg',quality:68})).toString('base64')
      for(const chunk of encoded.match(/.{1,3500}/g))console.log('CAPTURE_'+name+' '+chunk)
    }
    const checkLayout = async ()=>{
      const issues=await page.evaluate(()=>{
        const issues=[]
        for(const el of document.querySelectorAll('header *,#work *,#engineering *,.catalog *')) {
          const r=el.getBoundingClientRect()
          if(r.width>0&&(r.left < -1 || r.right>innerWidth+1))issues.push(el.className)
        }
        return issues
      })
      assert.deepEqual(issues,[])
    }
    await open('/#work')
    await capture('work')
    await page.getByRole('link',{name:/All projects/}).click()
    await page.waitForURL(base+'/projects')
    await page.locator('#catalog-title').waitFor()
    assert.equal(await page.locator('.catalog-row').count(),16)
    assert.equal(await page.locator('dialog').count(),0)
    assert.equal(await page.evaluate(()=>window.pageTransition),'off')
    await capture('projects')
    await page.getByRole('button',{name:'Hardware',exact:true}).click()
    await page.getByLabel('Search projects',{exact:true}).fill('C++')
    await page.locator('.catalog-row').filter({hasText:'Ghost Trap'}).click()
    const detail=page.locator('.project-detail')
    assert.match(await detail.innerText(),/3D-printed/)
    assert.match(page.url(),/project=ghost-trap/)
    await page.reload()
    assert.match(await detail.innerText(),/3D-printed/)
    await page.getByRole('link',{name:/Explore builds/}).click()
    await page.locator('.study-photo').waitFor()
    assert.match(await page.locator('.study-copy h3').innerText(),/Ghost trap/)
    for(const w of [320,360,390,480,640,767,768,820,980,1024,1280,1440,1920,2560]){
      await page.setViewportSize({width:w,height:920})
      for(const name of ['PKE meter','Ghost trap','Proton pack']){
        await page.locator('.build-selector button').filter({hasText:name}).click()
        for(let k=2;k>=0;k--){
          await page.locator('.photo-pin').nth(k).click()
          assert.equal(await page.locator('.build-note button').nth(k).getAttribute('aria-expanded'),'true')
        }
        await checkLayout()
      }
      if(w===390||w===1440){
        await page.locator('#engineering').evaluate(el=>el.scrollIntoView({block:'start'}))
        await capture('bench'+w)
      }
    }
    await page.getByRole('link',{name:'Project details'}).click()
    await page.locator('.catalog-row').first().waitFor()
    for(const w of [320,390,768,820,1024,1440,2560]){
      await page.setViewportSize({width:w,height:920})
      await page.locator('.catalog-row').first().click()
      if(w===390){await page.evaluate(()=>window.scrollTo(0,0));await capture('mobile')}
      const n=await page.locator('.catalog-row').count()
      for(let i=0;i<n;i++){
        const btn=page.locator('.catalog-row').nth(i)
        await btn.click()
        assert.equal(await btn.getAttribute('aria-pressed'),'true')
        assert.equal(await detail.count(),1)
        await checkLayout()
      }
    }
    await page.getByLabel('Search projects',{exact:true}).fill('no-such-item')
    await page.getByRole('button',{name:'Clear filters'}).click()
    assert.equal(await page.locator('.catalog-row').count(),16)
    assert.deepEqual(errors,[])
    await page.emulateMedia({reducedMotion:'no-preference'})
    await page.getByRole('link',{name:'Selected work',exact:true}).click()
    await page.waitForURL(base+'/#work')
    await page.waitForFunction(()=>window.pageTransition==='finished')
    await page.locator('.work-index article').nth(1).getByRole('heading').getByRole('button').click()
    assert.match(await page.locator('.work-image:visible').getAttribute('href'),/mission-control/)
    await page.getByRole('link',{name:/All projects/}).click()
    await page.waitForURL(base+'/projects')
    await page.locator('#catalog-title').waitFor()
    await page.waitForFunction(()=>window.pageTransition==='finished')
    assert.deepEqual(errors,[])
    console.log('page qa passed: routes, history, search, 16 projects, three builds, markers, 14 widths')
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
