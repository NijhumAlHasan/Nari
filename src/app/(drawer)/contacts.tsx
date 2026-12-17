import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Trash2, UserPlus } from 'lucide-react-native';
import { NariHeader } from '../../components/NariHeader';
import { isValidBangladeshPhone } from '../../services/sosService';
import { useAppState } from '../../state/AppStateContext';
import { colors, radii, spacing } from '../../theme/tokens';

export default function ContactsScreen() {
  const { contacts, addContact, removeContact } = useAppState();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relation, setRelation] = useState('Family');

  const handleAdd = async () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Enter your trusted contact name.');
      return;
    }
    if (!isValidBangladeshPhone(phone)) {
      Alert.alert('Invalid phone', 'Use a valid Bangladesh number (e.g., +8801711000001 or 01711000001).');
      return;
    }
    await addContact({ name: name.trim(), phone: phone.trim(), relation: relation.trim() || 'Trusted' });
    setName('');
    setPhone('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <NariHeader title="Emergency Contacts" showBack />
      <View style={styles.body}>
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Add Trusted Contact</Text>
          <TextInput
            style={styles.input}
            placeholder="Full Name (e.g., Amma)"
            placeholderTextColor={colors.inkMuted}
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={styles.input}
            placeholder="Phone (+88017...)"
            placeholderTextColor={colors.inkMuted}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
          <TextInput
            style={styles.input}
            placeholder="Relation (Family / Friend)"
            placeholderTextColor={colors.inkMuted}
            value={relation}
            onChangeText={setRelation}
          />
          <Pressable style={styles.addBtn} onPress={handleAdd}>
            <UserPlus size={18} color={colors.white} />
            <Text style={styles.addBtnText}>Save Contact</Text>
          </Pressable>
        </View>

        <FlatList
          data={contacts}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ gap: 10, paddingBottom: spacing.xl }}
          renderItem={({ item }) => (
            <View style={styles.contactCard}>
              <View>
                <Text style={styles.contactName}>{item.name}</Text>
                <Text style={styles.contactMeta}>
                  {item.phone} • {item.relation}
                </Text>
              </View>
              <Pressable onPress={() => removeContact(item.id)} hitSlop={10}>
                <Trash2 size={20} color={colors.dangerRed} />
              </Pressable>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.blushBg },
  body: { flex: 1, padding: spacing.md, gap: spacing.md },
  formCard: {
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: radii.md,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.ink },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.ink,
    backgroundColor: colors.blushBg,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.deepMagenta,
    paddingVertical: 12,
    borderRadius: radii.sm,
  },
  addBtnText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  contactCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  contactName: { fontSize: 15, fontWeight: '700', color: colors.ink },
  contactMeta: { fontSize: 13, color: colors.inkMuted, marginTop: 2 },
});
