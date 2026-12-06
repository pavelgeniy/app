import { router } from 'expo-router';

import { usePurchases } from './purchases';

/** Runs the action for Premium users; otherwise opens the paywall. */
export function requirePremium(action: () => void): void {
  if (usePurchases.getState().isPremium) action();
  else router.push('/paywall');
}
