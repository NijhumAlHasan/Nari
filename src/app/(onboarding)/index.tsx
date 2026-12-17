import React, { useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ArrowRight, BellRing, MapPin, ShieldCheck } from 'lucide-react-native';
import { useAppState } from '../../state/AppStateContext';
import { colors, radii, spacing } from '../../theme/tokens';

export default function OnboardingScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { completeOnboarding } = useAppState();
  const [step, setStep] = useState(0);

  const slides = [
    {
      key: 'alert',
      title: t('onboardingAlertTitle'),
      desc: t('onboardingAlertDesc'),
      icon: <BellRing size={64} color={colors.deepMagenta} />,
      badge: 'SOS • 999 • SMS',
    },
    {
      key: 'location',
      title: t('onboardingLocTitle'),
      desc: t('onboardingLocDesc'),
      icon: <MapPin size={64} color={colors.deepMagenta} />,
      badge: 'LIVE GPS',
    },
    {
      key: 'ready',
      title: t('appName'),
      desc: t('tagline'),
      icon: <ShieldCheck size={64} color={colors.deepMagenta} />,
      badge: 'SAFE MAP & AI',
    },
  ];

  const finish = async () => {
    await completeOnboarding();
    router.replace('/(drawer)/(tabs)');
  };

  const current = slides[step];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.brand}>NARI</Text>
      </View>

      <View style={styles.cardWrap}>
        <View style={styles.illustrationCircle}>
          {current.icon}
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{current.badge}</Text>
          </View>
        </View>

        <Text style={styles.title}>{current.title}</Text>
        <Text style={styles.desc}>{current.desc}</Text>

        <View style={styles.dotsRow}>
          {slides.map((s, idx) => (
            <View key={s.key} style={[styles.dot, idx === step && styles.dotActive]} />
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable onPress={finish} hitSlop={12}>
          <Text style={styles.skipText}>{t('skip')}</Text>
        </Pressable>

        <Pressable
          style={styles.nextBtn}
          onPress={() => {
            if (step < slides.length - 1) {
              setStep(step + 1);
            } else {
              finish();
            }
          }}
        >
          {step < slides.length - 1 ? (
            <ArrowRight size={22} color={colors.primaryPink} />
          ) : (
            <Text style={styles.startText}>{t('getStarted')}</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primaryPink,
    paddingHorizontal: spacing.lg,
    justifyContent: 'space-between',
  },
  topRow: {
    paddingTop: spacing.md,
    alignItems: 'center',
  },
  brand: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 2,
    color: colors.white,
  },
  cardWrap: {
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  illustrationCircle: {
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 6,
  },
  badge: {
    marginTop: spacing.sm,
    backgroundColor: colors.primaryPinkSoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.deepMagenta,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.white,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  desc: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.white,
    opacity: 0.92,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  dotActive: {
    width: 22,
    backgroundColor: colors.white,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.lg,
  },
  skipText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  nextBtn: {
    minWidth: 48,
    height: 48,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startText: {
    color: colors.primaryPink,
    fontWeight: '800',
    fontSize: 15,
  },
});
