/**
 * Public pages Apple requires on the paywall and in the App Store listing.
 * By default they are served by our own Worker (worker/src/pages.ts), so setting
 * EXPO_PUBLIC_FOOD_API_URL is enough; the explicit variables override it.
 */
const API_URL = (process.env.EXPO_PUBLIC_FOOD_API_URL ?? '').replace(/\/$/, '');

export const PRIVACY_URL = process.env.EXPO_PUBLIC_PRIVACY_URL || (API_URL ? `${API_URL}/privacy` : '');
export const TERMS_URL =
  process.env.EXPO_PUBLIC_TERMS_URL ||
  (API_URL ? `${API_URL}/terms` : 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/');
export const SUPPORT_URL = API_URL ? `${API_URL}/support` : '';
export const SUPPORT_EMAIL = process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? '';
