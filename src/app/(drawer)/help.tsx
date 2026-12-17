import React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { NariHeader } from '../../components/NariHeader';
import { colors, radii, spacing } from '../../theme/tokens';

const FAQS = [
  {
    q: 'How does the SOS button work?',
    a: 'Tapping SOS starts a short countdown (adjustable in Settings), then sends your live GPS coordinates to all saved emergency contacts.',
  },
  {
    q: 'What do the Safe Map colors mean?',
    a: 'Green zones indicate higher safety scores, yellow zones mean moderate caution, and red zones highlight areas with recent incident reports.',
  },
  {
    q: 'Which emergency numbers can I dial directly?',
    a: 'Use the 999 Call tab to reach Bangladesh National Emergency (999), Women & Children Helpline (109), or One-Stop Crisis Centre (10921).',
  },
];

export default function HelpCenterScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <NariHeader title="Help Center" showBack />
      <View style={styles.body}>
        {FAQS.map((item) => (
          <View key={item.q} style={styles.card}>
            <Text style={styles.q}>{item.q}</Text>
            <Text style={styles.a}>{item.a}</Text>
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.blushBg },
  body: { padding: spacing.md, gap: 12 },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  q: { fontSize: 15, fontWeight: '800', color: colors.ink },
  a: { fontSize: 13, color: colors.inkMuted, lineHeight: 19 },
});
