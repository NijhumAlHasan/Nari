import { Linking } from 'react-native';
import { SubscriptionTier } from '../types/nari';

export interface CheckoutResult {
  started: boolean;
  mode: 'sslcommerz' | 'local';
  message: string;
}

export async function startSubscriptionCheckout(
  tier: Exclude<SubscriptionTier, 'free'>,
  userPhone: string
): Promise<CheckoutResult> {
  const endpoint = process.env.EXPO_PUBLIC_SSLCOMMERZ_INIT_URL;
  if (!endpoint) {
    return {
      started: true,
      mode: 'local',
      message: `Activated ${tier.toUpperCase()} preview. Connect EXPO_PUBLIC_SSLCOMMERZ_INIT_URL for live bKash/Nagad/Card checkout.`,
    };
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tier, phone: userPhone }),
    });
    const data = await res.json();
    if (data?.gatewayUrl) {
      await Linking.openURL(data.gatewayUrl);
      return {
        started: true,
        mode: 'sslcommerz',
        message: 'Redirecting to SSLCommerz payment gateway...',
      };
    }
  } catch {
    // Fallback below
  }

  return {
    started: false,
    mode: 'sslcommerz',
    message: 'Unable to reach payment gateway. Please try again.',
  };
}
