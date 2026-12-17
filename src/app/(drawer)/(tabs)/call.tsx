import React, { useEffect, useState } from 'react';
import { Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PhoneCall, ShieldAlert } from 'lucide-react-native';
import { NariHeader } from '../../../components/NariHeader';
import { getApi } from '../../../services/apiClient';
import { callEmergencyNumber } from '../../../services/sosService';
import { HelplineItem } from '../../../types/nari';
import { colors, radii, spacing } from '../../../theme/tokens';

const FALLBACK_HELPLINES: HelplineItem[] = [
  { id: 'h1', number: '999', title: 'Bangladesh National Emergency', desc: 'Police, Fire & Ambulance (24/7 Toll-Free)' },
  { id: 'h2', number: '109', title: 'Women & Children Helpline', desc: 'Ministry of Women and Children Affairs (24/7)' },
  { id: 'h3', number: '10921', title: 'One-Stop Crisis Centre', desc: 'Medical, Legal & Police Support' },
];

export default function EmergencyCallScreen() {
  const [helplines, setHelplines] = useState<HelplineItem[]>(FALLBACK_HELPLINES);

  useEffect(() => {
    (async () => {
      const res = await getApi<{ helplines?: HelplineItem[] }>('/api/helplines');
      if (res?.helplines?.length) setHelplines(res.helplines);
    })();
  }, []);

  const handleCall = async (num: string) => {
    const ok = await callEmergencyNumber(num);
    if (!ok) {
      Alert.alert('Dialer unavailable', `Please dial ${num} from your phone.`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <NariHeader title="Emergency Helplines" />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.heroCard}>
          <ShieldAlert size={36} color={colors.dangerRed} />
          <Text style={styles.heroTitle}>Direct Emergency Dial</Text>
          <Text style={styles.heroSub}>Tap any helpline below to open your phone dialer immediately.</Text>
        </View>

        {helplines.map((h) => (
          <Pressable key={h.id} style={styles.card} onPress={() => handleCall(h.number)}>
            <View style={{ flex: 1 }}>
              <Text style={styles.num}>{h.number}</Text>
              <Text style={styles.title}>{h.title}</Text>
              <Text style={styles.desc}>{h.desc}</Text>
            </View>
            <View style={styles.callCircle}>
              <PhoneCall size={20} color={colors.white} />
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.blushBg },
  body: { padding: spacing.md, gap: 12, paddingBottom: 100 },
  heroCard: {
    backgroundColor: colors.white,
    borderRadius: radii.md,
    padding: spacing.md,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroTitle: { fontSize: 18, fontWeight: '800', color: colors.ink },
  heroSub: { fontSize: 13, color: colors.inkMuted, textAlign: 'center' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  num: { fontSize: 22, fontWeight: '900', color: colors.deepMagenta },
  title: { fontSize: 15, fontWeight: '700', color: colors.ink, marginTop: 2 },
  desc: { fontSize: 12, color: colors.inkMuted, marginTop: 2 },
  callCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.dangerRed,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
