const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const root = process.argv[2], out = process.argv[3], dsf = Number(process.argv[4] || 1);
fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((req, res) => {
  let p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) p = fs.existsSync(p + '.html') ? p + '.html' : path.join(root, 'index.html');
  const ext = path.extname(p); res.setHeader('content-type', {'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.ttf':'font/ttf'}[ext] || 'application/octet-stream');
  fs.createReadStream(p).pipe(res);
}).listen(8811);
const day = 864e5, now = Date.now();
const iso = (d, h = 9) => { const t = new Date(now - d * day); t.setHours(h, 0, 0, 0); return t.toISOString(); };
const weights = []; for (let w = 0; w <= 9; w++) weights.push({ id: 'w' + w, at: iso(63 - w * 7, 8), lb: +(231 - w * 2.1 - (w % 3 === 1 ? 0.6 : 0)).toFixed(1) });
const sites = ['Stomach, left','Stomach, right','Thigh, left','Thigh, right'];
const shots = []; for (let w = 0; w < 9; w++) shots.push({ id: 's' + w, at: iso(62 - w * 7, 19), medication: 'Zepbound', doseMg: w < 4 ? 2.5 : 5, site: sites[w % 4], note: '' });
const meals = [
  { id: 'm1', at: iso(0, 8), name: 'Greek yogurt bowl', items: [{ name: 'Greek yogurt', portion: '1 cup', proteinG: 23, kcal: 150 }, { name: 'Berries', portion: '1/2 cup', proteinG: 1, kcal: 40 }], proteinG: 24, kcal: 190 },
  { id: 'm2', at: iso(0, 13), name: 'Grilled chicken salad', items: [{ name: 'Grilled chicken', portion: '5 oz', proteinG: 43, kcal: 230 }, { name: 'Mixed greens', portion: '2 cups', proteinG: 2, kcal: 20 }], proteinG: 45, kcal: 250 },
];
for (let d = 1; d < 14; d++) meals.push({ id: 'mm' + d, at: iso(d, 13), name: 'Lunch', items: [], proteinG: 112 + (d % 4) * 6, kcal: 1200 });
const water = [{ id: 'a1', at: iso(0, 9), oz: 16 }, { id: 'a2', at: iso(0, 12), oz: 16 }, { id: 'a3', at: iso(0, 15), oz: 12 }];
const feelings = []; for (let d = 0; d < 10; d++) feelings.push({ id: 'f' + d, at: iso(d, 20), nausea: d % 5 === 2 ? 1 : 0, constipation: 0, fatigue: d % 3 === 0 ? 1 : 0, appetite: 'Low', note: '' });
const profile = { name: 'Sarah', medication: 'Zepbound', doseMg: 5, frequency: 'weekly', shotWeekday: new Date(now + 2 * day).getDay() + 1, startWeightLb: 231, goalWeightLb: 175, heightIn: 66, concerns: ['Losing muscle', 'Forgetting shots'], proteinGoalG: 110, waterGoalOz: 80, remindersOn: true, startedAt: iso(63) };
const seed = JSON.stringify({ state: { profile, shots, weights, meals, water, feelings, paywallSeen: true, aiConsent: true }, version: 1 });
const routes = (process.argv[5] || 'onboarding,index,log,progress,profile,add/food,paywall').split(',');
(async () => {
  const b = await chromium.launch();
  for (const r of routes) {
    const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: dsf, isMobile: true, hasTouch: true });
    const p = await ctx.newPage();
    if (r !== 'onboarding') await p.addInitScript((s) => localStorage.setItem('steady-data-v1', s), seed);
    await p.goto('http://localhost:8811/' + (r === 'index' ? '' : r)); await p.waitForTimeout(2500);
    await p.screenshot({ path: `${out}/${r.replace('/', '-')}.png` }); await ctx.close();
  }
  await b.close(); srv.close();
})();
