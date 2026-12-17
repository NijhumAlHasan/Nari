import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import { Linking, Platform } from 'react-native';
import { EmergencyContact } from '../types/nari';
import { postApi } from './apiClient';
import { buildSosMessage, isValidBangladeshPhone } from './sosHelpers';
import { getSupabaseClient } from './supabaseClient';

export { buildSosMessage, isValidBangladeshPhone };

export interface SosPayload {
  latitude: number | null;
  longitude: number | null;
  mapsUrl: string | null;
  timestamp: string;
  contactCount: number;
  smsOpened: boolean;
}

export async function getCurrentCoordinates(): Promise<{ latitude: number; longitude: number } | null> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return null;
    const loc = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    };
  } catch {
    return null;
  }
}

export async function dispatchSosAlert(
  userName: string,
  contacts: EmergencyContact[]
): Promise<SosPayload> {
  const coords = await getCurrentCoordinates();
  const message = buildSosMessage(userName, coords);
  const phones = contacts.map((c) => c.phone).filter(Boolean);

  await postApi('/api/sos/trigger', {
    userName,
    latitude: coords?.latitude ?? null,
    longitude: coords?.longitude ?? null,
  });

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from('sos_events').insert({
        user_name: userName,
        latitude: coords?.latitude ?? null,
        longitude: coords?.longitude ?? null,
        status: 'active',
      });
    } catch {
      // Continue local SMS fallback even if network fails
    }
  }

  let smsOpened = false;
  try {
    const available = await SMS.isAvailableAsync();
    if (available && phones.length > 0) {
      await SMS.sendSMSAsync(phones, message);
      smsOpened = true;
    }
  } catch {
    smsOpened = false;
  }

  return {
    latitude: coords?.latitude ?? null,
    longitude: coords?.longitude ?? null,
    mapsUrl: coords
      ? `https://maps.google.com/?q=${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}`
      : null,
    timestamp: new Date().toISOString(),
    contactCount: phones.length,
    smsOpened,
  };
}

export async function callEmergencyNumber(number = '999'): Promise<boolean> {
  const url = Platform.OS === 'ios' ? `telprompt:${number}` : `tel:${number}`;
  try {
    const canOpen = await Linking.canOpenURL(url);
    if (!canOpen) return false;
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}
