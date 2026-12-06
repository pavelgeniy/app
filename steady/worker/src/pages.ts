/**
 * Public pages that Apple and Google require for a subscription app:
 * privacy policy, terms of use and a support page. Served by the same Worker
 * so one deploy gives the app working links.
 */

const UPDATED = 'November 16, 2026';

function page(title: string, body: string): Response {
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Steady</title>
<style>
  body{font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:#12201A;background:#F4F7F5;margin:0}
  main{max-width:720px;margin:0 auto;padding:32px 20px 64px}
  h1{font-size:28px;margin:0 0 4px} h2{font-size:19px;margin:28px 0 8px}
  .muted{color:#4B5B54;font-size:14px} a{color:#0B6E50}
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
<p>Steady is a personal log for people taking GLP-1 medications. We built it so that your health information stays on your phone.</p>

<h2>What stays on your device</h2>
<p>Everything you enter (medication, doses, injection sites, weight, meals, water, how you feel, goals) is stored only on your device. We do not have accounts, and we do not upload, sync, sell or share this data. If you delete the app or tap <b>Profile › Delete all data</b>, it is gone.</p>

<h2>Meal photos</h2>
<p>When you use “Snap a meal”, the photo is reduced in size and sent over an encrypted connection to our server, which asks an AI model (Anthropic’s Claude) to estimate the foods and their protein and calories. The photo is processed only to return that estimate. We do not store it, and it is not linked to you. Anthropic processes it as our service provider and does not use it to train models. Please do not photograph people or documents.</p>

<h2>Subscriptions</h2>
<p>Purchases are handled by Apple (App Store) or Google (Google Play). We use RevenueCat to check whether your subscription is active. RevenueCat receives an anonymous app user ID and your purchase receipts, but no health data. See <a href="https://www.revenuecat.com/privacy">RevenueCat’s privacy policy</a>.</p>

<h2>Notifications</h2>
<p>Reminders are scheduled locally on your phone. No notification content is sent to us.</p>

<h2>What we do not do</h2>
<p>No advertising, no ad tracking, no analytics SDKs, no data brokers, no sale or sharing of personal information.</p>

<h2>Your rights (GDPR, UK GDPR, CCPA/CPRA)</h2>
<p>Because your health data never leaves your device, you control it directly: you can view, change, export (PDF report) and delete it in the app at any time. For subscription records, you can contact us and we will help you exercise your rights to access or deletion. You may also complain to your local data protection authority. Our legal basis for processing a meal photo is your request to analyze it (performance of the service and your explicit consent when you choose to send it).</p>

<h2>Children</h2>
<p>Steady is not intended for anyone under 18.</p>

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
<p>By using Steady you agree to these terms and to Apple’s <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">Standard End User License Agreement</a> (iOS) or Google Play’s terms (Android).</p>

<h2>Not medical advice</h2>
<p>Steady is a personal tracking tool. It is not a medical device and does not diagnose, treat or give medical advice. Protein and calorie estimates from photos are approximate. Always follow your doctor or pharmacist about your medication, dose and diet. In an emergency, call your local emergency number.</p>

<h2>Subscriptions</h2>
<p>Steady Premium is offered as an auto-renewing subscription (monthly or yearly), sometimes with a free trial. Payment is charged to your Apple ID or Google account when you confirm the purchase or when the trial ends. The subscription renews automatically unless you cancel at least 24 hours before the end of the current period. You can manage or cancel it in your device’s account settings. Any unused part of a free trial is forfeited when you buy a subscription. Refunds are handled by Apple or Google under their policies.</p>

<h2>Your data</h2>
<p>Your entries are stored on your device. You are responsible for backing up your device. See our <a href="/privacy">Privacy Policy</a>.</p>

<h2>Liability</h2>
<p>The app is provided “as is”. To the extent allowed by law, we are not liable for indirect or consequential damages arising from use of the app. Nothing in these terms limits rights you have as a consumer under the law of your country.</p>

<h2>Contact</h2>
<p>${email ? `<a href="mailto:${email}">${email}</a>` : 'Use the support link in the app.'}</p>`,
  );
}

function support(email: string): Response {
  return page(
    'Support',
    `<h1>Steady Support</h1>
<p>Questions, bugs or ideas? Write to us${email ? ` at <a href="mailto:${email}">${email}</a>` : ''}. We usually reply within 2 business days.</p>
<h2>Common questions</h2>
<p><b>How do I cancel my subscription?</b><br>iPhone: Settings › your name › Subscriptions › Steady. Android: Google Play › Profile › Payments &amp; subscriptions.</p>
<p><b>I reinstalled the app and lost Premium.</b><br>Open Profile and tap “Restore purchases”.</p>
<p><b>Where is my data?</b><br>Only on your phone. Use Progress › “Doctor report (PDF)” to save or share a copy.</p>
<p><b>How do I delete my data?</b><br>Profile › Delete all data, or delete the app.</p>`,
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
