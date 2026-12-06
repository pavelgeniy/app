/**
 * Public pages that Apple and Google require for a subscription app:
 * privacy policy, terms of use and a support page. Served by the same Worker
 * so one deploy gives the app working links.
 */

const UPDATED = 'November 17, 2026';

function page(title: string, body: string): Response {
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Clearlab</title>
<style>
  body{font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:#121A2B;background:#F5F7FB;margin:0}
  main{max-width:720px;margin:0 auto;padding:32px 20px 64px}
  h1{font-size:28px;margin:0 0 4px} h2{font-size:19px;margin:28px 0 8px}
  .muted{color:#4A5568;font-size:14px} a{color:#2346C9}
  nav{display:flex;gap:16px;margin-bottom:24px;font-size:14px}
</style></head>
<body><main>
<nav><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/support">Support</a></nav>
${body}
</main></body></html>`;
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
}

function privacy(email: string): Response {
  return page(
    'Privacy Policy',
    `<h1>Privacy Policy</h1><p class="muted">Last updated: ${UPDATED}</p>
<p>Clearlab helps you understand your own lab test results. Lab results are health data, so we designed the app to keep them on your phone and to collect as little as possible.</p>

<h2>What stays on your device</h2>
<p>Your reports, values, explanations, family profiles and settings are stored only on your device. We have no user accounts and keep no copy of your results. We do not sell or share them. If you delete the app or tap <b>Settings › Delete all data</b>, they are gone.</p>

<h2>Reading a report</h2>
<p>When you choose “Explain my results”, and only after you agree in the app, the photos or PDF of your report are sent over an encrypted connection to our server, which passes them to an AI model (Anthropic’s Claude) to read the values and write the explanation. The files are processed only to return that result. We do not store them, log their contents, or link them to you. Anthropic processes them as our service provider and does not use them to train models. You can cover your name, address and ID numbers before taking a photo. You can withdraw this consent at any time in Settings.</p>

<h2>Subscriptions</h2>
<p>Purchases are handled by Apple (App Store) or Google (Google Play). We use RevenueCat to check whether your subscription is active. RevenueCat receives an anonymous app user ID and purchase receipts, but no health data. See <a href="https://www.revenuecat.com/privacy">RevenueCat’s privacy policy</a>.</p>

<h2>What we do not do</h2>
<p>No advertising, no ad tracking, no analytics SDKs, no data brokers, no sale or sharing of personal information.</p>

<h2>Your rights (GDPR, UK GDPR, CCPA/CPRA, PIPEDA)</h2>
<p>Because your results never leave your device except for the moment of reading, you control them directly: you can view, export (PDF) and delete them in the app at any time. Our legal basis for processing report images, which contain health data, is your explicit consent (GDPR Art. 9(2)(a)), given in the app before the first scan. For subscription records you can contact us to exercise your rights of access or deletion. You may also complain to your local data protection authority. Data sent for reading may be processed in the United States by our providers under appropriate safeguards.</p>

<h2>Children</h2>
<p>Clearlab is not intended for children under 16 to use on their own. A parent may keep a child’s results in a family profile.</p>

<h2>Changes</h2>
<p>If this policy changes, we will update this page and the date above.</p>

<h2>Contact</h2>
<p>${email ? `<a href="mailto:${email}">${email}</a>` : 'Use the support link in the app.'}</p>`,
  );
}

function terms(email: string): Response {
  return page(
    'Terms of Use',
    `<h1>Terms of Use</h1><p class="muted">Last updated: ${UPDATED}</p>
<p>By using Clearlab you agree to these terms and to Apple’s <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">Standard End User License Agreement</a> (iOS) or Google Play’s terms (Android).</p>

<h2>Not medical advice</h2>
<p>Clearlab provides general educational information about lab tests. It is not a medical device and does not diagnose, treat or give medical advice. The AI can misread a value or a range, so always check the numbers against your original report. Reference ranges differ between laboratories. Always discuss your results with a doctor or other healthcare professional, and do not start, stop or change any treatment based on the app. In an emergency, call your local emergency number.</p>

<h2>Subscriptions</h2>
<p>Clearlab Premium is offered as an auto-renewing subscription (monthly or yearly), sometimes with a free trial. Payment is charged to your Apple ID or Google account when you confirm the purchase or when the trial ends. The subscription renews automatically unless you cancel at least 24 hours before the end of the current period. You can manage or cancel it in your device’s account settings. Any unused part of a free trial is forfeited when you buy a subscription. Refunds are handled by Apple or Google under their policies.</p>

<h2>Your data</h2>
<p>Your results are stored on your device. You are responsible for backing up your device. See our <a href="/privacy">Privacy Policy</a>.</p>

<h2>Liability</h2>
<p>The app is provided “as is”. To the extent allowed by law, we are not liable for indirect or consequential damages arising from use of the app. Nothing in these terms limits rights you have as a consumer under the law of your country.</p>

<h2>Contact</h2>
<p>${email ? `<a href="mailto:${email}">${email}</a>` : 'Use the support link in the app.'}</p>`,
  );
}

function support(email: string): Response {
  return page(
    'Support',
    `<h1>Clearlab Support</h1>
<p>Questions, bugs or ideas? Write to us${email ? ` at <a href="mailto:${email}">${email}</a>` : ''}. We usually reply within 2 business days.</p>
<h2>Common questions</h2>
<p><b>How do I cancel my subscription?</b><br>iPhone: Settings › your name › Subscriptions › Clearlab. Android: Google Play › Profile › Payments &amp; subscriptions.</p>
<p><b>I reinstalled the app and lost Premium.</b><br>Open Settings and tap “Restore purchases”.</p>
<p><b>Where is my data?</b><br>Only on your phone. Open a report and tap “Share PDF with doctor” to save or share a copy.</p>
<p><b>How do I delete my data?</b><br>Settings › Delete all data, or delete the app.</p>
<p><b>A value was read incorrectly.</b><br>Try a sharper photo in good light, or upload the PDF from your lab’s portal. You can also enter values by hand.</p>`,
  );
}

/** Returns a page for GET /privacy, /terms, /support (and / → support), or null. */
export function handlePage(pathname: string, supportEmail: string): Response | null {
  switch (pathname.replace(/\/$/, '') || '/') {
    case '/privacy':
      return privacy(supportEmail);
    case '/terms':
      return terms(supportEmail);
    case '/':
    case '/support':
      return support(supportEmail);
    default:
      return null;
  }
}
