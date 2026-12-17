import React from 'react';
import { Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react-native';
import { NariHeader } from '../../components/NariHeader';
import { startSubscriptionCheckout } from '../../services/paymentService';
import { useAppState } from '../../state/AppStateContext';
import { SubscriptionTier } from '../../types/nari';
import { colors, radii, spacing } from '../../theme/tokens';

const GATEWAYS = ['Visa / Mastercard / Amex', 'bKash', 'Nagad', 'Rocket', 'Upay'];

export default function SubscriptionsScreen() {
  const { t } = useTranslation();
  const { tier, setTier, profile, remoteConfig } = useAppState();

  const plans: {
    id: SubscriptionTier;
    title: string;
    price: string;
    period: string;
    features: string[];
  }[] = [
    {
      id: 'free',
      title: t('freePlanTitle'),
      price: t('freePlanPrice'),
      period: 'Always Free',
      features: ['SOS Panic Button', 'Live Location Sharing', 'Emergency Contacts'],
    },
    {
      id: 'instant',
      title: t('instantPlanTitle'),
      price: `${remoteConfig.instantPriceBDT} BDT`,
      period: t('instantPlanPeriod'),
      features: ['Everything in Free', 'Angel AI Safety Companion', 'Safe Map Risk Alerts'],
    },
    {
      id: 'plus',
      title: t('plusPlanTitle'),
      price: `${remoteConfig.plusPriceBDT} BDT`,
      period: t('plusPlanPeriod'),
      features: ['Everything in Instant', 'Priority Legal & Counseling', '2 Months Free vs Monthly'],
    },
  ];

  const handleSelect = async (selected: SubscriptionTier) => {
    if (selected === 'free') {
      await setTier('free');
      Alert.alert('Plan Updated', 'Active plan set to FREE.');
      return;
    }
    const result = await startSubscriptionCheckout(selected, profile.phone);
    if (result.started) {
      await setTier(selected);
    }
    Alert.alert('Subscription', result.message);
  };

  return (
    <SafeAreaView style={styles.container}>
      <NariHeader title={t('subscriptionsTitle')} showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        {plans.map((p) => {
          const active = tier === p.id;
          return (
            <Pressable
              key={p.id}
              style={[styles.planCard, active && styles.planCardActive]}
              onPress={() => handleSelect(p.id)}
            >
              <View style={styles.planTop}>
                <View>
                  <Text style={styles.planTitle}>{p.title}</Text>
                  <Text style={styles.planPeriod}>{p.period}</Text>
                </View>
                <Text style={styles.planPrice}>{p.price}</Text>
              </View>

              <View style={styles.features}>
                {p.features.map((f) => (
                  <View key={f} style={styles.featureRow}>
                    <Check size={15} color={colors.deepMagenta} />
                    <Text style={styles.featureText}>{f}</Text>
                  </View>
                ))}
              </View>

              <View style={[styles.selectPill, active && styles.selectPillActive]}>
                <Text style={[styles.selectText, active && { color: colors.white }]}>
                  {active ? 'Current Plan' : `Choose ${p.title}`}
                </Text>
              </View>
            </Pressable>
          );
        })}

        <View style={styles.gatewayBox}>
          <Text style={styles.gatewayTitle}>Supported Payment Channels (Bangladesh)</Text>
          <View style={styles.gatewayGrid}>
            {GATEWAYS.map((g) => (
              <View key={g} style={styles.gatewayChip}>
                <Text style={styles.gatewayChipText}>{g}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primaryPink },
  scroll: { padding: spacing.md, gap: 14, paddingBottom: spacing.xl },
  planCard: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  planCardActive: { borderColor: colors.deepMagenta },
  planTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planTitle: { fontSize: 17, fontWeight: '800', color: colors.ink },
  planPeriod: { fontSize: 12, color: colors.inkMuted },
  planPrice: { fontSize: 20, fontWeight: '900', color: colors.deepMagenta },
  features: { gap: 6 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  featureText: { fontSize: 13, color: colors.ink },
  selectPill: {
    paddingVertical: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryPinkSoft,
    alignItems: 'center',
  },
  selectPillActive: { backgroundColor: colors.deepMagenta },
  selectText: { fontWeight: '800', color: colors.deepMagenta, fontSize: 13 },
  gatewayBox: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: radii.md,
    padding: spacing.md,
    gap: 10,
  },
  gatewayTitle: { fontSize: 13, fontWeight: '700', color: colors.ink },
  gatewayGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gatewayChip: {
    backgroundColor: colors.blushBg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.sm,
  },
  gatewayChipText: { fontSize: 12, fontWeight: '600', color: colors.ink },
});
