const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const url = 'file://' + require('path').resolve(__dirname, 'index.html').replace(/ /g,'%20') + '';
  for (const [w,h,n] of [[1280,900,'desk'],[390,844,'phone']]) {
    const p = await b.newPage({ viewport:{width:w,height:h} });
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
    await p.goto(url, { waitUntil:'networkidle' }); await p.waitForTimeout(1200);
    const r = await p.evaluate(() => ({ overflow: document.documentElement.scrollWidth - innerWidth, cases: document.querySelectorAll('.case').length, idx: document.querySelectorAll('.row').length, rows: document.querySelectorAll('.tlr').length, status: document.getElementById('status').textContent }));
    // the dock sits below the fold at both sizes: icons stay hidden until it scrolls into view, then all land
    const dockState = () => p.evaluate(() => ({ go: document.querySelector('.dock').classList.contains('go'), shown: [...document.querySelectorAll('#dock a')].filter(a => getComputedStyle(a).opacity === '1').length, total: document.querySelectorAll('#dock a').length }));
    const dockLoad = await dockState();
    await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelector('.dock').scrollIntoView({ block:'center' }); });
    await p.waitForTimeout(2600);
    const dock = { load: dockLoad, scrolled: await dockState() };
    await p.evaluate(() => scrollTo(0,0));
    await p.screenshot({ path: require('path').join(require('os').tmpdir(), `portfolio-${n}.png`) });
    for (const sel of ['#timeline','.agents','#index','#contact']) { await p.evaluate(q => (document.documentElement.style.scrollBehavior='auto', document.querySelector(q).scrollIntoView({block:'start'})), sel); await p.waitForTimeout(250); await p.screenshot({ path: require('path').join(require('os').tmpdir(), `portfolio-${n}-${sel.replace(/[#.]/g,'')}.png`) }); }
    await p.evaluate(() => scrollTo(0,0));
    await p.click('.chip[data-t="Python"]');
    const f = await p.evaluate(() => ({ shown: document.querySelectorAll('.case:not([hidden]),.row:not([hidden])').length, off: document.querySelectorAll('.tlr.off').length, status: document.getElementById('status').textContent }));
    await p.click(".tlr[data-id=\"plumber-astro\"]"); await p.waitForTimeout(300);
    const after = await p.evaluate(() => ({ open: document.getElementById('p-plumber-astro').open, hash: location.hash }));
    // no featured project uses Python, so the filter hides all five; a start-here click must bring its case back
    await p.click('.chip[data-t="Python"]');
    const hiddenCases = await p.evaluate(() => document.querySelectorAll('.case[hidden]').length);
    await p.click('.start a[data-id="foreman"]'); await p.waitForTimeout(300);
    const start = await p.evaluate(h => ({ items: document.querySelectorAll('.start li').length, hiddenBefore: h, shown: !document.getElementById('p-foreman').hidden, hash: location.hash }), hiddenCases);
    // crosshair everywhere, links and buttons included
    const cursors = await p.evaluate(() => [...new Set(['body','a','.chip','.row summary'].map(q => getComputedStyle(document.querySelector(q)).cursor))]);
    if (cursors.join() !== 'crosshair') errs.push('cursors: ' + cursors.join());
    console.log(n, JSON.stringify({ r, f, after, start, dock, errs }));
    const ok = r.overflow <= 0 && !errs.length && after.open && start.shown && start.hiddenBefore > 0 && dock.load.shown === 0 && dock.scrolled.shown === dock.scrolled.total;
    if (!ok) { console.log(n, 'FAILED'); process.exitCode = 1; }
    await p.close();
  }
  await b.close();
})();
