const { chromium } = require('playwright');
const out = process.argv[2];
const mark = (stroke) => `
  <path d="M232 300 C 350 300, 390 480, 512 480 S 680 640, 780 640" fill="none" stroke="${stroke}" stroke-width="76" stroke-linecap="round"/>
  <circle cx="780" cy="640" r="64" fill="${stroke}"/>
  <path d="M232 790 L792 790" stroke="${stroke}" stroke-opacity="0.35" stroke-width="40" stroke-linecap="round"/>`;
const bg = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14946C"/><stop offset="1" stop-color="#0B5E44"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#g)"/>`;
const svgs = {
  'icon.png': [1024, `${bg}${mark('#FFFFFF')}`, false],
  'android-icon-background.png': [512, `<rect width="1024" height="1024" fill="#0E7A58"/>`, false],
  // foreground: mark scaled into the 66% safe zone
  'android-icon-foreground.png': [512, `<g transform="translate(512 512) scale(0.62) translate(-512 -540)">${mark('#FFFFFF')}</g>`, true],
  'android-icon-monochrome.png': [512, `<g transform="translate(512 512) scale(0.62) translate(-512 -540)">${mark('#000000')}</g>`, true],
  'splash-icon.png': [400, `<rect x="0" y="0" width="1024" height="1024" rx="230" fill="url(#g)"/>${mark('#FFFFFF')}`.replace('<rect', bg.split('<rect')[0] + '<rect'), true],
  'favicon.png': [48, `${bg}${mark('#FFFFFF')}`, false],
};
(async () => {
  const b = await chromium.launch(); 
  for (const [name, [size, body, transparent]] of Object.entries(svgs)) {
    const p = await b.newPage({ viewport: { width: size, height: size } });
    await p.setContent(`<html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="${size}" height="${size}">${body}</svg></body></html>`);
    await p.screenshot({ path: `${out}/${name}`, omitBackground: transparent });
    await p.close();
  }
  await b.close();
})();
