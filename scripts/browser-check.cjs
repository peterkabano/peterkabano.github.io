const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const root = path.resolve(__dirname,'..');
const output = path.join(root,'docs/build-review');

(async () => {
  fs.mkdirSync(output,{recursive:true});
  const browser = await chromium.launch({headless:true,args:['--disable-gpu'],...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {})});
  const results = [], errors = [], externalRequests = [];
  try {
    const page = await browser.newPage({viewport:{width:1200,height:900},reducedMotion:'reduce'});
    page.on('pageerror',error=>errors.push(error.message));
    page.on('request',req=>{if (!req.url().startsWith(base) && /^https?:/.test(req.url())) externalRequests.push(req.url());});
    const response=await page.goto(base);
    assert.equal(response.status(),200);
    assert.equal(await page.title(),'Peter Kabano | Geospatial & Environmental Intelligence');
    assert.equal(await page.locator('h1').count(),1);
    assert.deepEqual(await page.locator('main > section').evaluateAll(s=>s.map(e=>e.id)),['home','current-work','capabilities','experience','profile','research','contact']);
    assert.equal(await page.locator('.image-slot-space, .draft-banner, a[href^="mailto:"], a[href*="cvPeterKabano"]').count(),0);
    assert.equal(await page.locator('#contact p').last().innerText(),'Happy to connect!');
    assert.equal(await page.locator('#current-role details').count(),1);
    assert.equal(await page.locator('#current-role [data-disclosure=contribution]').getAttribute('open'),'');
    assert.equal(await page.locator('#capability-list li').count(),0);
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.className),'skip');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'main');
    const expected={'All experience':4,'Training':1,'Climate & vegetation':1,'Conservation':1,'Earth observation':3,'Ideation & planning':1};
    for (const [label,count] of Object.entries(expected)) {
      await page.getByRole('button',{name:label,exact:true}).click();
      assert.equal(await page.locator('#projects > article:visible').count(),count,label);
      assert.equal(await page.locator('.filters [aria-pressed=true]').count(),1);
      assert.equal(await page.locator('#current-role').isVisible(),true);
      assert.match(await page.locator('#filter-status').innerText(),new RegExp(`Showing ${count} of 4`));
    }
    await page.getByRole('button',{name:'All experience',exact:true}).click();
    for (const id of ['training','tropical-climates','conservation','proposals']) {
      const card=page.locator('#'+id), evidence=card.locator('[data-disclosure=evidence]'), contribution=card.locator('[data-disclosure=contribution]');
      await evidence.locator('summary').focus();await page.keyboard.press('Enter');
      assert.equal(await evidence.getAttribute('open'),'');assert.equal(await contribution.getAttribute('open'),null);
      await contribution.locator('summary').focus();await page.keyboard.press('Space');
      assert.equal(await contribution.getAttribute('open'),'');assert.equal(await evidence.getAttribute('open'),'');
      await evidence.locator('summary').click();await contribution.locator('summary').click();
    }
    results.push('Page metadata, reviewed section order, contact constraints, keyboard skip link, all six filters, and independent disclosures passed.');
    await page.getByRole('button',{name:'Conservation',exact:true}).click();
    await page.locator('[data-related="tropical-climates"]').click();
    assert.equal(await page.locator('#projects > article:visible').count(),4);
    assert.equal(await page.locator('#tropical-climates [data-disclosure=contribution]').getAttribute('open'),'');
    assert.equal(await page.locator('#tropical-climates [data-disclosure=evidence]').getAttribute('open'),null);
    assert.equal(await page.evaluate(()=>document.activeElement.parentElement.dataset.disclosure),'contribution');
    assert.ok(page.url().endsWith('#tropical-climates'));
    await page.goBack();
    await page.goto(base+'/#conservation');
    assert.equal(await page.locator('#conservation [data-disclosure=contribution]').getAttribute('open'),'');
    assert.equal(await page.locator('#evidence-library a').count(),15);
    assert.deepEqual(await page.locator('.evidence-group').evaluateAll(groups=>groups.map(g=>g.querySelectorAll('li').length)),[6,2,2,4,1]);
    assert.deepEqual(await page.locator('a[href^="#"]').evaluateAll(links=>links.filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.hash)),[]);
    for (const link of await page.locator('.evidence-navigation a').all()) await link.click();
    results.push('Related links reveal filtered experience and move keyboard focus; direct fragments, browser history, category navigation, and all 15 evidence entries passed.');
    for (const width of [1440,1200,768,390,320]) {
      await page.setViewportSize({width,height:900});
      await page.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'overflow at '+width);
    }
    await page.setViewportSize({width:640,height:900});
    await page.evaluate(()=>document.documentElement.style.fontSize='200%');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'overflow at 200% text');
    await page.evaluate(()=>document.documentElement.style.fontSize='');
    await page.locator('.landscape img').evaluate(i=>{i.loading='eager';return i.decode();});
    assert.equal(await page.locator('img').evaluateAll(images=>images.every(i=>i.complete && i.naturalWidth>0)),true);
    assert.equal(await page.locator('.landscape img').evaluate(i=>Math.abs(i.clientWidth/i.clientHeight-4/3)<0.02),true);
    assert.deepEqual(errors,[]);assert.deepEqual(externalRequests,[]);
    results.push('No overflow at 320–1440 px or with 200% text at 640 px; responsive photos loaded without distortion; no runtime errors or third-party requests.');
    for (const [url,fragment] of [['research.html','#experience'],['publications.html','#research'],['other.html','#training']]) {
      await page.goto(base+'/'+url);
      await page.waitForURL(u=>u.pathname==='/index.html' && u.hash===fragment);
    }
    for (const missing of ['/missing-page','/docs/cvPeterKabano.pdf','/content/portfolio.json','/feedback.md','/Codex_Portfolio_Brief.md','/docs/portfolio-review/index.html']) {
      assert.equal((await page.request.get(base+missing)).status(),404,missing);
    }
    results.push('Old research, publications, and teaching URLs lead to the matching sections; missing/private/planning paths return 404 from the publish output.');
    const noJS=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:900}});
    await noJS.goto(base);
    assert.equal(await noJS.locator('#projects > article:visible').count(),4);
    assert.equal(await noJS.locator('#evidence-library a').count(),15);
    assert.equal(await noJS.locator('.filters').isVisible(),false);
    const summary=noJS.locator('#training [data-disclosure=contribution] summary');
    await summary.focus();await noJS.keyboard.press('Enter');
    assert.equal(await noJS.locator('#training .detail-body').isVisible(),true);
    assert.match(await noJS.locator('#profile').innerText(),/University of Manchester/);
    await noJS.locator('.evidence-navigation a').last().click();
    assert.ok(noJS.url().endsWith('#evidence-funding'));
    results.push('With JavaScript disabled: all four experiences, full profile, and all evidence remain readable; native disclosures and category links work; inactive filters stay hidden.');
    await noJS.close();
    const bundled=await browser.newPage({viewport:{width:1200,height:900}});
    await bundled.route(/\.(css|js)(\?.*)?$/,route=>route.abort());
    for (const url of [base,'file://'+path.join(root,'dist/index.html')]) {
      await bundled.goto(url);
      assert.equal(await bundled.locator('body').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(252, 250, 245)');
      assert.equal(await bundled.locator('.hero').evaluate(e=>getComputedStyle(e).display),'grid');
      assert.ok(await bundled.locator('.hero-portrait img').evaluate(e=>e.clientWidth<=320 && e.clientWidth>0));
      await bundled.getByRole('button',{name:'Training',exact:true}).click();
      assert.equal(await bundled.locator('#projects > article:visible').count(),1);
      assert.equal(await bundled.locator('link[rel=icon]').getAttribute('href'),'assets/favicon.jpg');
    }
    const favicon=await bundled.request.get(base+'/assets/favicon.jpg');
    assert.equal(favicon.status(),200);
    assert.deepEqual(await favicon.body(),fs.readFileSync(path.join(root,'img/icon1.jpg')));
    await bundled.close();
    results.push('HTTP and direct-file previews retain their styled grid, bounded portrait, and working filters with external CSS/JS blocked; the served favicon matches the original tree image byte for byte.');
    for (const [width,name] of [[1200,'desktop'],[390,'mobile']]) {
      // Capture a fresh full-height viewport to avoid macOS Chrome tiled screenshot artifacts.
      const capture=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
      await capture.goto(base);
      await capture.locator('.landscape img').evaluate(i=>{i.loading='eager';return i.decode();});
      await capture.evaluate(()=>document.fonts.ready);
      const height=await capture.evaluate(()=>document.documentElement.scrollHeight);
      await capture.setViewportSize({width,height});
      await capture.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      await capture.screenshot({path:path.join(output,name+'.png'),animations:'disabled'});
      await capture.close();
    }
    fs.writeFileSync(path.join(output,'browser-results.json'),JSON.stringify(results,null,2)+'\n');
    console.log(results.join('\n'));
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
