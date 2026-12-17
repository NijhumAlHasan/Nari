import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Modal,
  Pressable,
  SafeAreaView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useTranslation } from 'react-i18next';
import { BellRing, MapPin, PhoneIncoming, Timer, Volume2, VolumeX } from 'lucide-react-native';
import { FakeCallModal } from '../../../components/FakeCallModal';
import { NariHeader } from '../../../components/NariHeader';
import { WalkWithMeModal } from '../../../components/WalkWithMeModal';
import { dispatchSosAlert, getCurrentCoordinates } from '../../../services/sosService';
import { useAppState } from '../../../state/AppStateContext';
import { colors, radii, spacing } from '../../../theme/tokens';

export default function PanicHomeScreen() {
  const { t } = useTranslation();
  const { profile, contacts, sosCountdownSec, remoteConfig } = useAppState();
  const features = remoteConfig.features;
  const [countdown, setCountdown] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const [sirenActive, setSirenActive] = useState(false);
  const [lastStatus, setLastStatus] = useState<string | null>(null);
  const [fakeCallOpen, setFakeCallOpen] = useState(false);
  const [walkWithMeOpen, setWalkWithMeOpen] = useState(false);
  const sirenPlayer = useAudioPlayer(require('../../../../assets/siren.wav'));

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
    sirenPlayer.loop = true;
  }, [sirenPlayer]);

  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      triggerSosNow();
      return;
    }
    const timer = setTimeout(() => setCountdown((prev) => (prev !== null ? prev - 1 : null)), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const startSiren = async () => {
    setSirenActive(true);
    await setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
    sirenPlayer.loop = true;
    await sirenPlayer.seekTo(0);
    sirenPlayer.play();
  };

  const stopSiren = () => {
    setSirenActive(false);
    sirenPlayer.pause();
  };

  const startSosCountdown = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    if (features.sirenOnSos) {
      await startSiren();
    }
    setCountdown(sosCountdownSec);
  };

  const triggerSosNow = async () => {
    setCountdown(null);
    setSending(true);
    try {
      const result = await dispatchSosAlert(profile.name, contacts);
      setLastStatus(
        `${t('sosSentTitle')}: ${t('sosSentBody', { count: result.contactCount })}${
          result.mapsUrl ? `\n${result.mapsUrl}` : ''
        }`
      );
      Alert.alert(t('sosSentTitle'), t('sosSentBody', { count: result.contactCount }));
    } finally {
      setSending(false);
    }
  };

  const handleShareLocation = async () => {
    const coords = await getCurrentCoordinates();
    const url = coords
      ? `https://maps.google.com/?q=${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}`
      : 'Dhaka, Bangladesh (Enable GPS for exact pin)';
    await Share.share({
      message: `${profile.name} shared live location via NARI: ${url}`,
    });
  };

  const toggleSiren = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    if (!sirenActive) {
      await startSiren();
    } else {
      stopSiren();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <NariHeader title={t('appName')} />

      <View style={styles.main}>
        <View style={styles.headerBlock}>
          <Text style={styles.heading}>{t('sosHeading')}</Text>
          <Text style={styles.subheading}>{t('sosSubheading')}</Text>
          <View style={styles.readinessPill}>
            <View style={styles.readinessDot} />
            <Text style={styles.readinessText}>
              {contacts.length} Contacts Ready •{' '}
              {sosCountdownSec === 0 ? 'Instant SOS' : `${sosCountdownSec}s Countdown`}
            </Text>
          </View>
          {remoteConfig.bannerMessage ? (
            <View style={styles.adminBanner}>
              <Text style={styles.adminBannerText}>{remoteConfig.bannerMessage}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.sosStage}>
          <Animated.View style={[styles.outerRing, { transform: [{ scale: pulseAnim }] }]}>
            <View style={styles.middleRing}>
              <Pressable
                style={styles.sosButton}
                onPress={startSosCountdown}
                disabled={sending}
                accessibilityRole="button"
                accessibilityLabel="SOS Panic Button"
              >
                <Text style={styles.sosLabel}>{sending ? '...' : t('sosButton')}</Text>
              </Pressable>
            </View>
          </Animated.View>
        </View>

        {lastStatus ? (
          <View style={styles.statusBanner}>
            <Text style={styles.statusText}>{lastStatus}</Text>
          </View>
        ) : null}

        <View style={styles.dock}>
          <Pressable style={styles.dockItem} onPress={toggleSiren}>
            <View style={[styles.dockIconWrap, sirenActive && styles.dockIconActive]}>
              {sirenActive ? (
                <Volume2 size={20} color={colors.white} />
              ) : (
                <VolumeX size={20} color={colors.deepMagenta} />
              )}
            </View>
            <Text style={styles.dockLabel} numberOfLines={1}>
              {sirenActive ? 'Active' : 'Siren'}
            </Text>
          </Pressable>

          <Pressable style={styles.dockItem} onPress={handleShareLocation}>
            <View style={styles.dockIconWrap}>
              <MapPin size={20} color={colors.deepMagenta} />
            </View>
            <Text style={styles.dockLabel} numberOfLines={1}>
              Location
            </Text>
          </Pressable>

          {features.fakeCall ? (
            <Pressable style={styles.dockItem} onPress={() => setFakeCallOpen(true)}>
              <View style={styles.dockIconWrap}>
                <PhoneIncoming size={20} color={colors.deepMagenta} />
              </View>
              <Text style={styles.dockLabel} numberOfLines={1}>
                Fake Call
              </Text>
            </Pressable>
          ) : null}

          {features.walkWithMe ? (
            <Pressable style={styles.dockItem} onPress={() => setWalkWithMeOpen(true)}>
              <View style={styles.dockIconWrap}>
                <Timer size={20} color={colors.deepMagenta} />
              </View>
              <Text style={styles.dockLabel} numberOfLines={1}>
                Walk
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <FakeCallModal visible={fakeCallOpen} onClose={() => setFakeCallOpen(false)} />
      <WalkWithMeModal
        visible={walkWithMeOpen}
        onClose={() => setWalkWithMeOpen(false)}
        onEscalateSos={triggerSosNow}
      />

      <Modal visible={countdown !== null} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <BellRing size={36} color={colors.dangerRed} />
            <Text style={styles.modalTitle}>{t('sosCountdownTitle')}</Text>
            <Text style={styles.modalBody}>
              {t('sosCountdownBody', { seconds: countdown ?? 0 })}
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => {
                  stopSiren();
                  setCountdown(null);
                }}
              >
                <Text style={styles.cancelText}>{t('cancelSos')}</Text>
              </Pressable>
              <Pressable style={styles.sendNowBtn} onPress={triggerSosNow}>
                <Text style={styles.sendNowText}>{t('sendNow')}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primaryPink },
  main: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 100,
  },
  headerBlock: {
    alignItems: 'center',
    gap: 8,
  },
  heading: {
    color: colors.white,
    fontSize: 23,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  subheading: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    paddingHorizontal: spacing.sm,
  },
  readinessPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  readinessDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#4ADE80',
  },
  readinessText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  adminBanner: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.md,
    marginTop: 4,
  },
  adminBannerText: {
    color: colors.deepMagenta,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  sosStage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  outerRing: {
    width: 256,
    height: 256,
    borderRadius: 128,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  middleRing: {
    width: 204,
    height: 204,
    borderRadius: 102,
    backgroundColor: 'rgba(255,255,255,0.26)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosButton: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.96)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8E1342',
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  sosLabel: {
    color: colors.deepMagenta,
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: 2.5,
  },
  statusBanner: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: radii.md,
    padding: spacing.sm,
    width: '100%',
    marginBottom: spacing.sm,
  },
  statusText: { color: colors.ink, fontSize: 12, textAlign: 'center' },
  dock: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: radii.lg,
    paddingVertical: 12,
    paddingHorizontal: 8,
    justifyContent: 'space-around',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  dockItem: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  dockIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  dockIconActive: {
    backgroundColor: colors.dangerRed,
  },
  dockLabel: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 11,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    padding: spacing.lg,
    alignItems: 'center',
    gap: 12,
  },
  modalTitle: { fontSize: 19, fontWeight: '800', color: colors.ink },
  modalBody: { fontSize: 14, color: colors.inkMuted, textAlign: 'center' },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: spacing.sm, width: '100%' },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  cancelText: { color: colors.ink, fontWeight: '700' },
  sendNowBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radii.sm,
    backgroundColor: colors.dangerRed,
    alignItems: 'center',
  },
  sendNowText: { color: colors.white, fontWeight: '700' },
});
