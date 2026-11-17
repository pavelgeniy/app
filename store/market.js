const { chromium } = require('playwright'); const fs = require('fs');
const [src, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const items = [
  ['report-r3', 'Every value<br>explained simply', 'Snap your blood test and see what is in range and what it means'],
  ['marker-ldl-cholesterol', 'See how your<br>results change', 'Trends for cholesterol, vitamin D, sugar, thyroid and more'],
  ['onboarding', 'In your<br>language', 'English, Español, Українська, Русский, Deutsch, Français and more'],
  ['index', 'Photo or PDF,<br>ready in seconds', 'Your results stay on your phone. No account needed'],
  ['trends', 'Everything in<br>one place', 'Trends for every test, family profiles and a PDF summary for your doctor'],
];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 3 });
  let n = 1;
  for (const [file, h, sub] of items) {
    const img = 'data:image/png;base64,' + fs.readFileSync(`${src}/${file}.png`).toString('base64');
    await p.setContent(`<html><body style="margin:0;width:430px;height:932px;overflow:hidden;background:linear-gradient(160deg,#3A5EF0,#1B37A8);font-family:-apple-system,'Inter','Segoe UI',Roboto,sans-serif;color:#fff;text-align:center">
      <div style="padding:58px 28px 0"><div style="font-size:36px;font-weight:800;line-height:1.1;letter-spacing:-0.5px">${h}</div>
      <div style="font-size:16px;opacity:.88;margin-top:12px;line-height:1.35">${sub}</div></div>
      <img src="${img}" style="width:330px;margin-top:30px;border-radius:38px;border:8px solid #0E1A4F;box-shadow:0 20px 50px rgba(0,0,0,.35)"></body></html>`);
    await p.waitForTimeout(200);
    await p.screenshot({ path: `${out}/${n++}-${file}.png` });
  }
  await b.close();
})();
