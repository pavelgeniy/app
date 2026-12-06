import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { formatDate } from './dates';
import { LOCALES, translate, type Lang } from './i18n';
import { rangeText } from './markers';
import { CATEGORIES, type Person, type Report } from './types';

function esc(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
}

const FLAG_COLOR: Record<string, string> = { normal: '#11704A', low: '#A14A06', high: '#A14A06', abnormal: '#B42318', unknown: '#4A5568' };

/** A one-page summary of a report for the doctor, in the user's language. */
export function buildReportHtml(r: Report, person: Person | undefined, lang: Lang): string {
  const t = (k: Parameters<typeof translate>[1], v?: Record<string, string | number>) => translate(lang, k, v);
  const groups = CATEGORIES.map((c) => ({ c, ms: r.markers.filter((m) => m.category === c) })).filter((g) => g.ms.length);
  const table = groups
    .map(
      (g) => `<tr class="cat"><td colspan="4">${esc(t(`cat.${g.c}`))}</td></tr>` +
        g.ms
          .map(
            (m) =>
              `<tr><td>${esc(m.name)}</td><td><b>${esc(m.valueText)}</b> ${esc(m.unit)}</td><td>${esc(rangeText(m))}</td><td style="color:${FLAG_COLOR[m.flag]};font-weight:600">${esc(t(`flag.${m.flag}`))}</td></tr>`,
          )
          .join(''),
    )
    .join('');
  const questions = r.questions.length
    ? `<h2>${esc(t('rep.questions'))}</h2><ol>${r.questions.map((q) => `<li>${esc(q)}</li>`).join('')}</ol>`
    : '';
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>
body{font-family:-apple-system,Helvetica,Arial,sans-serif;color:#121A2B;margin:32px;font-size:11pt}
h1{font-size:20pt;margin:0 0 4px}h2{font-size:13pt;margin:20px 0 8px}
.muted{color:#4A5568}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #E6EAF2;padding:5px 4px;text-align:left;vertical-align:top}
th{font-weight:600}.cat td{background:#F5F7FB;font-weight:700;padding-top:8px}
.box{background:#F5F7FB;border-radius:8px;padding:10px;margin-top:12px;line-height:1.5}
.small{font-size:8.5pt;color:#4A5568;margin-top:24px}
</style></head><body>
<h1>${esc(t('pdf.title'))}</h1>
<div class="muted">${esc(t('pdf.patient'))}: ${esc(person?.name || '—')} · ${esc(formatDate(r.date, LOCALES[lang]))}${r.labName ? ` · ${esc(r.labName)}` : ''}</div>
${r.summary ? `<div class="box">${esc(r.summary)}</div>` : ''}
<h2>${esc(t('rep.all'))}</h2>
<table><tr><th>${esc(t('pdf.test'))}</th><th>${esc(t('pdf.result'))}</th><th>${esc(t('pdf.range'))}</th><th>${esc(t('pdf.status'))}</th></tr>${table}</table>
${questions}
<p class="small">${esc(t('pdf.footer'))}</p>
</body></html>`;
}

export async function shareReport(r: Report, person: Person | undefined, lang: Lang): Promise<void> {
  const { uri } = await Print.printToFileAsync({ html: buildReportHtml(r, person, lang) });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: translate(lang, 'rep.share') });
  }
}
