import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Phone, PhoneOff, User } from 'lucide-react-native';
import { colors, radii, spacing } from '../theme/tokens';

interface FakeCallModalProps {
  visible: boolean;
  callerName?: string;
  onClose: () => void;
}

export function FakeCallModal({
  visible,
  callerName = 'Amma (Home)',
  onClose,
}: FakeCallModalProps) {
  const [answered, setAnswered] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!visible) {
      setAnswered(false);
      setSeconds(0);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [visible]);

  useEffect(() => {
    if (!visible || !answered) return;
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [visible, answered]);

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <View style={styles.container}>
        <View style={styles.topInfo}>
          <View style={styles.avatar}>
            <User size={48} color={colors.white} />
          </View>
          <Text style={styles.caller}>{callerName}</Text>
          <Text style={styles.status}>
            {answered ? `${mins}:${secs} • Connected` : 'Incoming Mobile Call...'}
          </Text>
          {answered ? (
            <Text style={styles.script}>
              "Hello? Yes, I am 2 minutes away—stay on the phone with me until I reach the gate."
            </Text>
          ) : null}
        </View>

        <View style={styles.actions}>
          {!answered ? (
            <>
              <Pressable style={[styles.circleBtn, styles.decline]} onPress={onClose}>
                <PhoneOff size={28} color={colors.white} />
                <Text style={styles.btnLabel}>Decline</Text>
              </Pressable>
              <Pressable
                style={[styles.circleBtn, styles.accept]}
                onPress={() => setAnswered(true)}
              >
                <Phone size={28} color={colors.white} />
                <Text style={styles.btnLabel}>Accept</Text>
              </Pressable>
            </>
          ) : (
            <Pressable style={[styles.circleBtn, styles.decline]} onPress={onClose}>
              <PhoneOff size={28} color={colors.white} />
              <Text style={styles.btnLabel}>End Call</Text>
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#13111A',
    justifyContent: 'space-between',
    paddingVertical: 70,
    paddingHorizontal: spacing.lg,
  },
  topInfo: { alignItems: 'center', gap: 12 },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.drawerPlum,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  caller: { color: colors.white, fontSize: 28, fontWeight: '800' },
  status: { color: '#CBD5E1', fontSize: 15 },
  script: {
    marginTop: spacing.lg,
    backgroundColor: 'rgba(255,255,255,0.08)',
    color: '#F8FAFC',
    padding: spacing.md,
    borderRadius: radii.md,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  circleBtn: {
    width: 74,
    height: 74,
    borderRadius: 37,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  accept: { backgroundColor: '#16A34A' },
  decline: { backgroundColor: '#DC2626' },
  btnLabel: { color: colors.white, fontSize: 11, fontWeight: '700' },
});
