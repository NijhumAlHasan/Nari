import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRouter } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { ArrowLeft, Menu } from 'lucide-react-native';
import { useAppState } from '../state/AppStateContext';
import { colors, spacing } from '../theme/tokens';

interface NariHeaderProps {
  title?: string;
  showBack?: boolean;
  backgroundColor?: string;
}

export function NariHeader({
  title = 'NARI',
  showBack = false,
  backgroundColor = colors.primaryPink,
}: NariHeaderProps) {
  const navigation = useNavigation();
  const router = useRouter();
  const { profile } = useAppState();

  return (
    <View style={[styles.header, { backgroundColor }]}>
      <Pressable
        onPress={() => {
          if (showBack) {
            router.back();
          } else {
            navigation.dispatch(DrawerActions.openDrawer());
          }
        }}
        hitSlop={12}
        accessibilityLabel={showBack ? 'Go back' : 'Open menu'}
      >
        {showBack ? (
          <ArrowLeft size={24} color={colors.white} />
        ) : (
          <Menu size={24} color={colors.white} />
        )}
      </Pressable>

      <Text style={styles.title}>{title}</Text>

      <Pressable
        style={styles.avatar}
        onPress={() => router.push('/(drawer)/account' as never)}
        accessibilityLabel="My Account"
      >
        <Text style={styles.avatarText}>{profile.name.slice(0, 1).toUpperCase()}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
  },
  title: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.deepMagenta,
    fontWeight: '800',
    fontSize: 14,
  },
});
