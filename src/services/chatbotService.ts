import { postApi } from './apiClient';
import { getCurrentCoordinates } from './sosService';

function getOfflineSafetyReply(q: string, coords: { latitude: number; longitude: number } | null): string {
  if (q.includes('location') || q.includes('where am i')) {
    if (coords) {
      return `Your current GPS coordinates are ${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}.\nMap link: https://maps.google.com/?q=${coords.latitude.toFixed(5)},${coords.longitude.toFixed(5)}\n\nTap the Location icon on the Home screen anytime to share this with your emergency contacts.`;
    }
    return 'Location permission is currently disabled. Please enable GPS in Settings so I can show your exact coordinates and nearby police stations.';
  }

  if (q.includes('help') || q.includes('emergency') || q.includes('danger') || q.includes('follow')) {
    return 'If you feel unsafe right now:\n1. Tap the SOS button on the Home tab to alert your contacts.\n2. Call 999 (National Emergency) or 109 (Women & Children Helpline).\n3. Move toward a well-lit public space or a NARI Safe Haven shown on the Safe Map.';
  }

  if (q.includes('tip') || q.includes('safe') || q.includes('night') || q.includes('travel')) {
    return 'Top NARI Travel Safety Tips:\n• Share your live route before boarding a rickshaw, CNG, or ride-share.\n• Keep your phone charged above 20% and SOS Shake enabled in Settings.\n• Check Safe Map zone colors before walking through unfamiliar streets after dark.';
  }

  if (q.includes('legal') || q.includes('police') || q.includes('report')) {
    return 'To report harassment or abuse in Bangladesh:\n• Call 999 for immediate police dispatch.\n• Call 109 (toll-free, 24/7) for Women Support & Legal Aid.\n• Visit the nearest Police Station Women & Children Help Desk.';
  }

  return "I'm here to help with immediate safety steps, live location checks, nearby emergency helplines (999 / 109), and travel safety tips. What do you need right now?";
}

export async function getSafetyAiReply(input: string, language: 'en' | 'bn' = 'en'): Promise<string> {
  const q = input.toLowerCase().trim();
  const coords = q.includes('location') || q.includes('where am i') ? await getCurrentCoordinates() : null;

  const data = await postApi<{ reply?: string; text?: string }>('/api/ai/safety-companion', {
    message: input,
    location: coords ? `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}` : 'Dhaka, Bangladesh',
    language,
  });

  const serverReply = data?.reply || data?.text;
  if (typeof serverReply === 'string' && serverReply.trim()) {
    return serverReply;
  }

  return getOfflineSafetyReply(q, coords);
}
