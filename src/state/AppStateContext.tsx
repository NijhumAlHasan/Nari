import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from '../i18n';
import { deleteApi, getApi, postApi } from '../services/apiClient';
import { EmergencyContact, RemoteConfig, SubscriptionTier, UserProfile } from '../types/nari';

const STORAGE_KEY = '@nari_app_state_v1';

const DEFAULT_REMOTE_CONFIG: RemoteConfig = {
  sosCountdownSec: 3,
  maintenanceMode: false,
  bannerMessage: '',
  instantPriceBDT: 120,
  plusPriceBDT: 1200,
  features: {
    sirenOnSos: true,
    fakeCall: true,
    walkWithMe: true,
    safeMap: true,
    peerGuard: true,
    angelChat: true,
    discreetCalculator: true,
    community: true,
  },
};

interface AppState {
  ready: boolean;
  onboardingDone: boolean;
  profile: UserProfile;
  contacts: EmergencyContact[];
  tier: SubscriptionTier;
  language: 'en' | 'bn';
  sosCountdownSec: number;
  shakeToSos: boolean;
  remoteConfig: RemoteConfig;
  refreshRemoteConfig: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  resetOnboarding: () => Promise<void>;
  updateProfile: (profile: UserProfile) => Promise<void>;
  addContact: (contact: Omit<EmergencyContact, 'id'>) => Promise<void>;
  removeContact: (id: string) => Promise<void>;
  setTier: (tier: SubscriptionTier) => Promise<void>;
  setLanguage: (lang: 'en' | 'bn') => Promise<void>;
  setSosCountdownSec: (sec: number) => Promise<void>;
  setShakeToSos: (enabled: boolean) => Promise<void>;
}

const defaultContacts: EmergencyContact[] = [
  { id: 'c1', name: 'Amma (Mother)', phone: '+8801711000001', relation: 'Family' },
  { id: 'c2', name: 'Nusrat Jahan', phone: '+8801811000002', relation: 'Friend' },
];

const defaultProfile: UserProfile = {
  name: 'Tasnim Rahman',
  phone: '+8801700000000',
  city: 'Dhaka',
};

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [contacts, setContacts] = useState<EmergencyContact[]>(defaultContacts);
  const [tier, setTierState] = useState<SubscriptionTier>('free');
  const [language, setLanguageState] = useState<'en' | 'bn'>('en');
  const [sosCountdownSec, setSosCountdownSecState] = useState(3);
  const [shakeToSos, setShakeToSosState] = useState(true);
  const [remoteConfig, setRemoteConfig] = useState<RemoteConfig>(DEFAULT_REMOTE_CONFIG);

  const refreshRemoteConfig = async () => {
    const remoteCfg = await getApi<Partial<RemoteConfig>>('/api/config');
    if (remoteCfg) {
      const merged: RemoteConfig = {
        ...DEFAULT_REMOTE_CONFIG,
        ...remoteCfg,
        features: {
          ...DEFAULT_REMOTE_CONFIG.features,
          ...(remoteCfg.features ?? {}),
        },
      };
      setRemoteConfig(merged);
      if (typeof remoteCfg.sosCountdownSec === 'number') {
        setSosCountdownSecState(remoteCfg.sosCountdownSec);
      }
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (typeof parsed.onboardingDone === 'boolean') setOnboardingDone(parsed.onboardingDone);
          if (parsed.profile) setProfile(parsed.profile);
          if (Array.isArray(parsed.contacts)) setContacts(parsed.contacts);
          if (parsed.tier) setTierState(parsed.tier);
          if (parsed.language === 'bn' || parsed.language === 'en') {
            setLanguageState(parsed.language);
            await i18n.changeLanguage(parsed.language);
          }
          if (typeof parsed.sosCountdownSec === 'number') setSosCountdownSecState(parsed.sosCountdownSec);
          if (typeof parsed.shakeToSos === 'boolean') setShakeToSosState(parsed.shakeToSos);
        }
      } catch {
        // Fallback to defaults if storage is unavailable
      }
      try {
        const [, remoteContacts] = await Promise.all([
          refreshRemoteConfig(),
          getApi<{ contacts?: EmergencyContact[] }>('/api/contacts'),
        ]);
        if (remoteContacts?.contacts?.length) {
          setContacts(remoteContacts.contacts);
        }
      } catch {
        // Keep local state if backend is offline
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const persist = async (patch: Record<string, unknown>) => {
    try {
      const next = {
        onboardingDone,
        profile,
        contacts,
        tier,
        language,
        sosCountdownSec,
        shakeToSos,
        ...patch,
      };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write errors in restricted environments
    }
  };

  const completeOnboarding = async () => {
    setOnboardingDone(true);
    await persist({ onboardingDone: true });
  };

  const resetOnboarding = async () => {
    setOnboardingDone(false);
    await persist({ onboardingDone: false });
  };

  const updateProfile = async (next: UserProfile) => {
    setProfile(next);
    await persist({ profile: next });
  };

  const addContact = async (contact: Omit<EmergencyContact, 'id'>) => {
    const res = await postApi<{ contact?: EmergencyContact; contacts?: EmergencyContact[] }>(
      '/api/contacts',
      contact
    );
    const next = res?.contacts ?? [...contacts, { ...contact, id: `c_${Date.now()}` }];
    setContacts(next);
    await persist({ contacts: next });
  };

  const removeContact = async (id: string) => {
    const res = await deleteApi<{ contacts?: EmergencyContact[] }>(`/api/contacts/${id}`);
    const next = res?.contacts ?? contacts.filter((c) => c.id !== id);
    setContacts(next);
    await persist({ contacts: next });
  };

  const setTier = async (next: SubscriptionTier) => {
    setTierState(next);
    await persist({ tier: next });
  };

  const setLanguage = async (lang: 'en' | 'bn') => {
    setLanguageState(lang);
    await i18n.changeLanguage(lang);
    await persist({ language: lang });
  };

  const setSosCountdownSec = async (sec: number) => {
    setSosCountdownSecState(sec);
    await persist({ sosCountdownSec: sec });
  };

  const setShakeToSos = async (enabled: boolean) => {
    setShakeToSosState(enabled);
    await persist({ shakeToSos: enabled });
  };

  return (
    <AppStateContext.Provider
      value={{
        ready,
        onboardingDone,
        profile,
        contacts,
        tier,
        language,
        sosCountdownSec,
        shakeToSos,
        remoteConfig,
        refreshRemoteConfig,
        completeOnboarding,
        resetOnboarding,
        updateProfile,
        addContact,
        removeContact,
        setTier,
        setLanguage,
        setSosCountdownSec,
        setShakeToSos,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
