import React, { useState } from 'react';
import { Alert, Pressable, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native';
import { NariHeader } from '../../components/NariHeader';
import { useAppState } from '../../state/AppStateContext';
import { colors, radii, spacing } from '../../theme/tokens';

export default function AccountScreen() {
  const { profile, updateProfile, tier } = useAppState();
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [city, setCity] = useState(profile.city);

  const save = async () => {
    await updateProfile({ name: name.trim(), phone: phone.trim(), city: city.trim() });
    Alert.alert('Saved', 'Your NARI profile has been updated.');
  };

  return (
    <SafeAreaView style={styles.container}>
      <NariHeader title="My Account" showBack />
      <View style={styles.body}>
        <View style={styles.card}>
          <Text style={styles.badge}>Active Plan: {tier.toUpperCase()}</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Full Name" />
          <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="Phone" />
          <TextInput style={styles.input} value={city} onChangeText={setCity} placeholder="City" />
          <Pressable style={styles.btn} onPress={save}>
            <Text style={styles.btnText}>Save Profile</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.blushBg },
  body: { padding: spacing.md },
  card: {
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: radii.md,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryPinkSoft,
    color: colors.deepMagenta,
    fontWeight: '800',
    fontSize: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.ink,
  },
  btn: {
    backgroundColor: colors.deepMagenta,
    paddingVertical: 12,
    borderRadius: radii.sm,
    alignItems: 'center',
  },
  btnText: { color: colors.white, fontWeight: '700' },
});
