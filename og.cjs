// Draws og.png, the 1200x630 link-preview image, from the live page's own pixel name and project icons.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto('file://' + path.resolve(__dirname, 'index.html').replace(/ /g, '%20'), { waitUntil: 'networkidle' });
  await p.evaluate(() => {
    const name = document.querySelector('.pxname').cloneNode(true);
    const icons = [...document.querySelectorAll('#dock .ico')].map(n => n.outerHTML).join('');
    const css = document.createElement('style');
    css.textContent = `*{animation:none!important;transition:none!important}
      body{margin:0;background:var(--paper)}
      #og{--nh:100px;width:1200px;height:630px;box-sizing:border-box;padding:64px 72px 44px;display:flex;flex-direction:column;justify-content:space-between}
      #og .pxname svg{display:inline-block}
      #og .kick{margin:0;font-size:26px;max-width:none}
      #og .tag{margin:6px 0 0;font-size:34px;color:var(--ink);max-width:900px;line-height:1.3}
      #og .icons{display:flex;justify-content:space-between}
      #og .icons .ico{width:46px;height:46px}
      #og .rule{position:absolute;left:0;right:0;bottom:0;height:12px;background:var(--stitch) 0 0/100% 12px no-repeat}`;
    document.head.append(css);
    document.body.innerHTML = `<div id="og" class="hero">
      <p class="kick"><b>AI Engineer Intern</b> at DAVID AI · Information Systems, BYU ’27</p>
      <div><div class="name"></div>
      <p class="tag">I build AI agents that do real work for small businesses.</p></div>
      <div class="icons">${icons}</div><div class="rule"></div></div>`;
    document.querySelector('#og .name').append(name);
  });
  await p.screenshot({ path: path.resolve(__dirname, 'og.png') });
  await b.close();
})();
