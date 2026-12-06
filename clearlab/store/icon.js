const { chromium } = require('playwright');
const out = process.argv[2];
const mark = (stroke, accent) => `
  <rect x="282" y="196" width="460" height="632" rx="64" fill="none" stroke="${stroke}" stroke-width="56"/>
  <path d="M392 384 H600 M392 512 H632 M392 640 H540" stroke="${stroke}" stroke-width="48" stroke-linecap="round"/>
  <circle cx="660" cy="640" r="40" fill="${accent}"/>`;
const bg = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3A5EF0"/><stop offset="1" stop-color="#1B37A8"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#g)"/>`;
const svgs = {
  'icon.png': [1024, `${bg}${mark('#FFFFFF', '#5EE0A8')}`, false],
  'android-icon-background.png': [512, `<rect width="1024" height="1024" fill="#2346C9"/>`, false],
  // foreground: mark scaled into the 66% safe zone
  'android-icon-foreground.png': [512, `<g transform="translate(512 512) scale(0.62) translate(-512 -512)">${mark('#FFFFFF', '#5EE0A8')}</g>`, true],
  'android-icon-monochrome.png': [512, `<g transform="translate(512 512) scale(0.62) translate(-512 -512)">${mark('#000000', '#000000')}</g>`, true],
  'splash-icon.png': [400, `<rect x="0" y="0" width="1024" height="1024" rx="230" fill="url(#g)"/>${mark('#FFFFFF', '#5EE0A8')}`.replace('<rect', bg.split('<rect')[0] + '<rect'), true],
  'favicon.png': [48, `${bg}${mark('#FFFFFF', '#5EE0A8')}`, false],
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
