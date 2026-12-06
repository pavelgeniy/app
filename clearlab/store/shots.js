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
const M = (key, name, value, unit, lo, hi, category, explanation = '') => {
  const flag = value < lo ? 'low' : value > hi ? 'high' : 'normal';
  return { key, name, value, valueText: String(value), unit, refLow: lo, refHigh: hi, refText: '', flag, category, explanation };
};
const E = {
  hgb: 'Hemoglobin carries oxygen in your red blood cells. Your result is within the usual range, which means your blood is carrying oxygen normally.',
  ldl: 'LDL is often called “bad” cholesterol because high levels can build up in blood vessels over time. Your result is above the lab’s range. Diet, activity, weight and family history all play a role, so this is a good one to discuss with your doctor.',
  vd: 'Vitamin D helps your body absorb calcium and supports bones and muscles. Your level is below the range, which is very common, especially in winter or with little sun exposure. Doctors often recheck it or suggest ways to raise it.',
  fer: 'Ferritin shows how much iron your body has stored. Your result is at the lower end of normal.',
  tsh: 'TSH is a hormone that tells your thyroid how hard to work. A normal TSH usually means your thyroid is working as expected.',
  glu: 'Fasting glucose is the amount of sugar in your blood after not eating. Your result is in range.',
  a1c: 'HbA1c reflects your average blood sugar over the last 2–3 months. Your result is within the normal range.',
};
const panel = (ldl, vd, hgb, chol, a1c, ex) => [
  M('hemoglobin', 'Hemoglobin', hgb, 'g/dL', 12, 15.5, 'blood_count', ex ? E.hgb : ''),
  M('wbc', 'White blood cells', 6.2, 'x10^3/µL', 4, 11, 'blood_count'),
  M('platelets', 'Platelets', 254, 'x10^3/µL', 150, 400, 'blood_count'),
  M('glucose', 'Glucose, fasting', 92, 'mg/dL', 70, 99, 'diabetes', ex ? E.glu : ''),
  M('hba1c', 'Hemoglobin A1c', a1c, '%', 4, 5.6, 'diabetes', ex ? E.a1c : ''),
  M('total cholesterol', 'Total cholesterol', chol, 'mg/dL', 100, 199, 'lipids'),
  M('ldl cholesterol', 'LDL cholesterol', ldl, 'mg/dL', 0, 99, 'lipids', ex ? E.ldl : ''),
  M('hdl cholesterol', 'HDL cholesterol', 58, 'mg/dL', 40, 100, 'lipids'),
  M('triglycerides', 'Triglycerides', 128, 'mg/dL', 0, 149, 'lipids'),
  M('alt', 'ALT', 24, 'U/L', 7, 35, 'liver'),
  M('creatinine', 'Creatinine', 0.84, 'mg/dL', 0.57, 1.0, 'kidney'),
  M('tsh', 'TSH', 2.1, 'mIU/L', 0.45, 4.5, 'thyroid', ex ? E.tsh : ''),
  M('vitamin d', 'Vitamin D, 25-OH', vd, 'ng/mL', 30, 100, 'vitamins_minerals', ex ? E.vd : ''),
  M('ferritin', 'Ferritin', 38, 'ng/mL', 15, 150, 'iron', ex ? E.fer : ''),
];
const R = (id, date, markers, extra = {}) => ({ id, personId: 'p1', date, labName: 'Quest Diagnostics', source: 'scan', summary: '', questions: [], seeDoctorSoon: false, markers, language: 'en', createdAt: date, ...extra });
const reports = [
  R('r1', '2025-11-04', panel(172, 16, 13.1, 236, 5.5, false)),
  R('r2', '2026-04-15', panel(158, 22, 13.5, 221, 5.4, false)),
  R('r3', '2026-11-10', panel(141, 24, 13.8, 192, 5.3, true), {
    summary: 'Most of your results are in the normal range, including your blood count, blood sugar, liver, kidney and thyroid tests. Two values are outside the lab’s range: LDL cholesterol is above it and vitamin D is below it. Both have improved since your last test, and both are common and worth discussing with your doctor.',
    questions: ['Is my LDL cholesterol something we should treat, or keep working on with diet and exercise?', 'Should I take vitamin D, and at what dose?', 'When should I repeat these tests?'],
  }),
];
const people = [{ id: 'p1', name: 'Maria', sex: 'female', birthYear: 1984 }];
const lang = process.env.LANG_CODE || 'en';
const seed = JSON.stringify({ state: { onboarded: true, language: lang, people, activePersonId: 'p1', reports, scansUsed: 1, paywallSeen: true, aiConsent: true }, version: 1 });
const seedFresh = JSON.stringify({ state: { onboarded: false, language: lang, people: [], activePersonId: '', reports: [], scansUsed: 0, paywallSeen: false, aiConsent: false }, version: 1 });
const routes = (process.argv[5] || 'onboarding,index,report/r3,trends,marker/ldl%20cholesterol,scan,manual,settings,paywall').split(',');
(async () => {
  const b = await chromium.launch();
  for (const r of routes) {
    const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: dsf, isMobile: true, hasTouch: true });
    const p = await ctx.newPage();
    await p.addInitScript((s) => localStorage.setItem('clearlab-data-v1', s), r === 'onboarding' ? seedFresh : seed);
    await p.goto('http://localhost:8811/' + (r === 'index' ? '' : r)); await p.waitForTimeout(2500);
    await p.screenshot({ path: `${out}/${r.replace(/\//g, '-').replace(/%20/g, '-')}.png` }); await ctx.close();
  }
  await b.close(); srv.close();
})();
