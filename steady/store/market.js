const { chromium } = require('playwright'); const fs = require('fs');
const [src, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const items = [
  ['index', 'Never miss<br>a shot', 'Dose reminders, injection sites, protein and water in one place'],
  ['progress', 'See your progress<br>week by week', 'Weight trend with every dose change marked'],
  ['log', 'Log meals with<br>one photo', 'AI estimates protein so you keep your muscle'],
  ['onboarding', 'Built for<br>GLP-1 journeys', 'Zepbound, Mounjaro, Wegovy, Ozempic and compounded'],
];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 3 });
  let n = 1;
  for (const [file, h, sub] of items) {
    const img = 'data:image/png;base64,' + fs.readFileSync(`${src}/${file}.png`).toString('base64');
    await p.setContent(`<html><body style="margin:0;width:430px;height:932px;overflow:hidden;background:linear-gradient(160deg,#14946C,#0B5E44);font-family:-apple-system,'Inter','Segoe UI',Roboto,sans-serif;color:#fff;text-align:center">
      <div style="padding:58px 28px 0"><div style="font-size:36px;font-weight:800;line-height:1.1;letter-spacing:-0.5px">${h}</div>
      <div style="font-size:16px;opacity:.88;margin-top:12px;line-height:1.35">${sub}</div></div>
      <img src="${img}" style="width:330px;margin-top:30px;border-radius:38px;border:8px solid #0A2E22;box-shadow:0 20px 50px rgba(0,0,0,.35)"></body></html>`);
    await p.waitForTimeout(200);
    await p.screenshot({ path: `${out}/${n++}-${file}.png` });
  }
  await b.close();
})();
