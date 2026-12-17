import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { ShieldCheck, Timer } from 'lucide-react-native';
import { colors, radii, spacing } from '../theme/tokens';

interface WalkWithMeModalProps {
  visible: boolean;
  onClose: () => void;
  onEscalateSos: () => void;
}

export function WalkWithMeModal({
  visible,
  onClose,
  onEscalateSos,
}: WalkWithMeModalProps) {
  const [selectedMinutes, setSelectedMinutes] = useState(15);
  const [remainingSec, setRemainingSec] = useState<number | null>(null);

  useEffect(() => {
    if (remainingSec === null) return;
    if (remainingSec <= 0) {
      setRemainingSec(null);
      onClose();
      onEscalateSos();
      return;
    }
    const timer = setTimeout(() => setRemainingSec((s) => (s !== null ? s - 1 : null)), 1000);
    return () => clearTimeout(timer);
  }, [remainingSec, onClose, onEscalateSos]);

  const mins = remainingSec !== null ? Math.floor(remainingSec / 60) : selectedMinutes;
  const secs = remainingSec !== null ? remainingSec % 60 : 0;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Timer size={34} color={colors.deepMagenta} />
          <Text style={styles.title}>Walk With Me</Text>
          <Text style={styles.sub}>
            Set a trip timer. If you do not check in before it expires, NARI automatically triggers SOS.
          </Text>

          {remainingSec === null ? (
            <View style={styles.pills}>
              {[5, 15, 30].map((m) => (
                <Pressable
                  key={m}
                  style={[styles.pill, selectedMinutes === m && styles.pillActive]}
                  onPress={() => setSelectedMinutes(m)}
                >
                  <Text style={[styles.pillText, selectedMinutes === m && { color: colors.white }]}>
                    {m} min
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.timerBox}>
              <Text style={styles.timerText}>
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </Text>
              <Text style={styles.timerHint}>Monitoring your journey...</Text>
            </View>
          )}

          <View style={styles.actions}>
            {remainingSec === null ? (
              <>
                <Pressable style={styles.cancelBtn} onPress={onClose}>
                  <Text style={styles.cancelText}>Close</Text>
                </Pressable>
                <Pressable
                  style={styles.startBtn}
                  onPress={() => setRemainingSec(selectedMinutes * 60)}
                >
                  <Text style={styles.startText}>Start Trip</Text>
                </Pressable>
              </>
            ) : (
              <Pressable
                style={styles.safeBtn}
                onPress={() => {
                  setRemainingSec(null);
                  onClose();
                }}
              >
                <ShieldCheck size={18} color={colors.white} />
                <Text style={styles.startText}>I'm Safe (Check In)</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    padding: spacing.lg,
    alignItems: 'center',
    gap: 12,
  },
  title: { fontSize: 20, fontWeight: '800', color: colors.ink },
  sub: { fontSize: 13, color: colors.inkMuted, textAlign: 'center', lineHeight: 19 },
  pills: { flexDirection: 'row', gap: 10, width: '100%' },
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
  pillText: { fontWeight: '700', color: colors.ink },
  timerBox: { alignItems: 'center', paddingVertical: 8 },
  timerText: { fontSize: 38, fontWeight: '900', color: colors.deepMagenta },
  timerHint: { fontSize: 12, color: colors.inkMuted },
  actions: { flexDirection: 'row', gap: 10, width: '100%', marginTop: 6 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  cancelText: { color: colors.ink, fontWeight: '700' },
  startBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radii.sm,
    backgroundColor: colors.deepMagenta,
    alignItems: 'center',
  },
  safeBtn: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 12,
    borderRadius: radii.sm,
    backgroundColor: colors.safeGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startText: { color: colors.white, fontWeight: '700' },
});
