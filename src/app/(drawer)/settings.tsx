import React from 'react';
import { Pressable, SafeAreaView, StyleSheet, Switch, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { NariHeader } from '../../components/NariHeader';
import { useAppState } from '../../state/AppStateContext';
import { colors, radii, spacing } from '../../theme/tokens';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const {
    language,
    setLanguage,
    sosCountdownSec,
    setSosCountdownSec,
    shakeToSos,
    setShakeToSos,
  } = useAppState();

  return (
    <SafeAreaView style={styles.container}>
      <NariHeader title={t('settingsTitle')} showBack />
      <View style={styles.body}>
        <View style={styles.card}>
          <Text style={styles.label}>{t('languageLabel')}</Text>
          <View style={styles.row}>
            {(['en', 'bn'] as const).map((lang) => (
              <Pressable
                key={lang}
                style={[styles.pill, language === lang && styles.pillActive]}
                onPress={() => setLanguage(lang)}
              >
                <Text style={[styles.pillText, language === lang && { color: colors.white }]}>
                  {lang === 'en' ? 'English' : 'বাংলা (Bengali)'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>{t('countdownLabel')}</Text>
          <View style={styles.row}>
            {[0, 3, 5].map((sec) => (
              <Pressable
                key={sec}
                style={[styles.pill, sosCountdownSec === sec && styles.pillActive]}
                onPress={() => setSosCountdownSec(sec)}
              >
                <Text style={[styles.pillText, sosCountdownSec === sec && { color: colors.white }]}>
                  {sec === 0 ? 'Instant' : `${sec}s`}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={[styles.card, styles.switchRow]}>
          <Text style={styles.label}>{t('shakeSosLabel')}</Text>
          <Switch
            value={shakeToSos}
            onValueChange={setShakeToSos}
            trackColor={{ true: colors.deepMagenta, false: colors.border }}
          />
        </View>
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
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 15, fontWeight: '700', color: colors.ink },
  row: { flexDirection: 'row', gap: 10 },
  pill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    backgroundColor: colors.blushBg,
  },
  pillActive: { backgroundColor: colors.deepMagenta, borderColor: colors.deepMagenta },
  pillText: { fontSize: 13, fontWeight: '700', color: colors.ink },
});
