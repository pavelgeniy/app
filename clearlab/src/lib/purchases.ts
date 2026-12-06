import { useEffect } from 'react';
import { Platform } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';
import { create } from 'zustand';

/** The RevenueCat entitlement that unlocks Premium. Create it with this id in the RevenueCat dashboard. */
export const ENTITLEMENT_ID = 'premium';

const IOS_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '';
const ANDROID_KEY = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '';
const apiKey = Platform.select({ ios: IOS_KEY, android: ANDROID_KEY, default: '' });

/**
 * Without a RevenueCat key (early development, Expo Go) everything is unlocked
 * so the app can be tested end to end. Release builds must set the keys.
 */
export const purchasesEnabled = apiKey.length > 0;

type PurchaseState = {
  ready: boolean;
  isPremium: boolean;
  packages: PurchasesPackage[];
  setFromCustomerInfo: (info: CustomerInfo) => void;
};

export const usePurchases = create<PurchaseState>()((set) => ({
  ready: !purchasesEnabled,
  isPremium: !purchasesEnabled,
  packages: [],
  setFromCustomerInfo: (info) => set({ isPremium: ENTITLEMENT_ID in info.entitlements.active }),
}));

let configured = false;

/** Call once from the root layout. */
export function usePurchasesSetup(): void {
  useEffect(() => {
    if (!purchasesEnabled || configured) return;
    configured = true;
    Purchases.configure({ apiKey });
    const { setFromCustomerInfo } = usePurchases.getState();
    Purchases.addCustomerInfoUpdateListener(setFromCustomerInfo);
    (async () => {
      try {
        const [info, offerings] = await Promise.all([Purchases.getCustomerInfo(), Purchases.getOfferings()]);
        setFromCustomerInfo(info);
        usePurchases.setState({ packages: offerings.current?.availablePackages ?? [], ready: true });
      } catch (e) {
        console.warn('RevenueCat setup failed', e);
        usePurchases.setState({ ready: true });
      }
    })();
  }, []);
}

export type PurchaseResult = 'purchased' | 'cancelled' | 'error';

export async function buy(pkg: PurchasesPackage): Promise<PurchaseResult> {
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    usePurchases.getState().setFromCustomerInfo(customerInfo);
    return ENTITLEMENT_ID in customerInfo.entitlements.active ? 'purchased' : 'error';
  } catch (e) {
    if ((e as { userCancelled?: boolean }).userCancelled) return 'cancelled';
    console.warn('Purchase failed', e);
    return 'error';
  }
}

export async function restore(): Promise<boolean> {
  if (!purchasesEnabled) return true;
  try {
    const info = await Purchases.restorePurchases();
    usePurchases.getState().setFromCustomerInfo(info);
    return ENTITLEMENT_ID in info.entitlements.active;
  } catch (e) {
    console.warn('Restore failed', e);
    return false;
  }
}
