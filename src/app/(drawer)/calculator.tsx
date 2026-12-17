import React, { useState } from 'react';
import { Alert, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { dispatchSosAlert } from '../../services/sosService';
import { useAppState } from '../../state/AppStateContext';
import { colors, radii, spacing } from '../../theme/tokens';

const KEYS = [
  ['7', '8', '9', '/'],
  ['4', '5', '6', '*'],
  ['1', '2', '3', '-'],
  ['C', '0', '=', '+'],
];

export default function DiscreetCalculatorScreen() {
  const router = useRouter();
  const { profile, contacts } = useAppState();
  const [display, setDisplay] = useState('0');

  const onPressKey = async (key: string) => {
    if (key === 'C') {
      setDisplay('0');
      return;
    }

    if (key === '=') {
      if (display === '999' || display === '1122') {
        setDisplay('0');
        await dispatchSosAlert(profile.name, contacts);
        Alert.alert('Silent SOS Sent', 'Discreet emergency alert dispatched.');
        return;
      }
      try {
        // Basic arithmetic evaluation for calculator disguise
        const sanitized = display.replace(/[^0-9+\-*/.]/g, '');
        const result = Function(`"use strict"; return (${sanitized || '0'})`)();
        setDisplay(String(result));
      } catch {
        setDisplay('Error');
      }
      return;
    }

    setDisplay((prev) => (prev === '0' || prev === 'Error' ? key : prev + key));
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.hint}>Calculator • (999= for Silent SOS)</Text>
        </Pressable>
      </View>

      <View style={styles.displayWrap}>
        <Text style={styles.displayText} numberOfLines={1}>
          {display}
        </Text>
      </View>

      <View style={styles.pad}>
        {KEYS.map((row, idx) => (
          <View key={idx} style={styles.row}>
            {row.map((k) => {
              const isOp = ['/', '*', '-', '+', '='].includes(k);
              return (
                <Pressable
                  key={k}
                  style={[styles.key, isOp && styles.opKey]}
                  onPress={() => onPressKey(k)}
                >
                  <Text style={[styles.keyText, isOp && { color: colors.white }]}>{k}</Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111827', justifyContent: 'space-between', padding: spacing.md },
  topBar: { paddingVertical: 8, alignItems: 'center' },
  hint: { color: '#6B7280', fontSize: 12 },
  displayWrap: { flex: 1, justifyContent: 'flex-end', alignItems: 'flex-end', padding: spacing.md },
  displayText: { color: colors.white, fontSize: 52, fontWeight: '300' },
  pad: { gap: 12, paddingBottom: spacing.md },
  row: { flexDirection: 'row', gap: 12 },
  key: {
    flex: 1,
    height: 70,
    borderRadius: radii.lg,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  opKey: { backgroundColor: '#F59E0B' },
  keyText: { color: colors.white, fontSize: 24, fontWeight: '600' },
});
