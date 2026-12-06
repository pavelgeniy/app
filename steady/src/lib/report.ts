import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { DAY_MS, formatShort } from './dates';
import type { FeelingEntry, MealEntry, Profile, ShotEntry, WeightEntry } from './types';

type Data = {
  profile: Profile;
  shots: ShotEntry[];
  weights: WeightEntry[];
  meals: MealEntry[];
  feelings: FeelingEntry[];
};

const SEVERITY = ['None', 'Mild', 'Moderate', 'Severe'];

function esc(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
}

export function buildReportHtml(d: Data, days: number, now = new Date()): string {
  const since = new Date(now.getTime() - days * DAY_MS).toISOString();
  const inRange = <T extends { at: string }>(xs: T[]) => xs.filter((x) => x.at >= since).sort((a, b) => a.at.localeCompare(b.at));
  const shots = inRange(d.shots);
  const weights = inRange(d.weights);
  const feelings = inRange(d.feelings);
  const meals = inRange(d.meals);

  const first = weights[0]?.lb;
  const last = weights[weights.length - 1]?.lb;
  const change = first !== undefined && last !== undefined ? (last - first).toFixed(1) : '—';

  const proteinDays = new Map<string, number>();
  for (const m of meals) {
    const k = m.at.slice(0, 10);
    proteinDays.set(k, (proteinDays.get(k) ?? 0) + m.proteinG);
  }
  const avgProtein = proteinDays.size
    ? Math.round([...proteinDays.values()].reduce((a, b) => a + b, 0) / proteinDays.size)
    : null;

  const rows = (cells: string[][]) => cells.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('');

  return `<!doctype html><html><head><meta charset="utf-8"><style>
body{font-family:-apple-system,Helvetica,Arial,sans-serif;color:#12201A;margin:32px;font-size:12pt}
h1{font-size:20pt;margin:0 0 4px}h2{font-size:14pt;margin:24px 0 8px}
.muted{color:#4B5B54}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #E6ECE9;padding:6px 4px;text-align:left}
th{font-weight:600}.box{display:flex;gap:24px;margin-top:12px}.box div{flex:1;background:#F4F7F5;border-radius:8px;padding:10px}
.small{font-size:9pt;color:#4B5B54;margin-top:24px}
</style></head><body>
<h1>GLP-1 progress report</h1>
<div class="muted">${esc(d.profile.name || 'Patient')} · ${formatShort(new Date(since))} – ${formatShort(now)} (${days} days)</div>
<div class="box">
<div><b>Medication</b><br>${esc(d.profile.medication)}, current ${d.profile.doseMg} mg ${d.profile.frequency}</div>
<div><b>Weight change</b><br>${change} lb (${first ?? '—'} → ${last ?? '—'})</div>
<div><b>Avg. logged protein</b><br>${avgProtein !== null ? `${avgProtein} g/day` : '—'} (goal ${d.profile.proteinGoalG} g)</div>
</div>
<h2>Doses</h2>
<table><tr><th>Date</th><th>Medication</th><th>Dose</th><th>Site</th><th>Note</th></tr>
${rows(shots.map((s) => [formatShort(new Date(s.at)), s.medication, `${s.doseMg} mg`, s.site, s.note]))}</table>
<h2>Weight</h2>
<table><tr><th>Date</th><th>Weight, lb</th></tr>${rows(weights.map((w) => [formatShort(new Date(w.at)), String(w.lb)]))}</table>
<h2>Side effects</h2>
<table><tr><th>Date</th><th>Nausea</th><th>Constipation</th><th>Fatigue</th><th>Appetite</th><th>Note</th></tr>
${rows(feelings.map((f) => [formatShort(new Date(f.at)), SEVERITY[f.nausea], SEVERITY[f.constipation], SEVERITY[f.fatigue], f.appetite, f.note]))}</table>
<p class="small">Self-reported by the patient in the Steady app. Not a medical record and not medical advice.</p>
</body></html>`;
}

export async function shareReport(d: Data, days: number): Promise<void> {
  const { uri } = await Print.printToFileAsync({ html: buildReportHtml(d, days) });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Share report' });
  }
}
