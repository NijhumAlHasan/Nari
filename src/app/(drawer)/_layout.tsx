import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Drawer } from 'expo-router/drawer';
import { DrawerContentScrollView } from '@react-navigation/drawer';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import {
  Bot,
  Calculator,
  CircleDollarSign,
  HelpCircle,
  LogOut,
  MapPin,
  PhoneCall,
  Radio,
  Settings,
  User,
  Users,
} from 'lucide-react-native';
import { useAppState } from '../../state/AppStateContext';
import { colors, spacing } from '../../theme/tokens';

type NariDrawerProps = Parameters<NonNullable<React.ComponentProps<typeof Drawer>['drawerContent']>>[0];

function NariDrawerContent(props: NariDrawerProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const { profile, resetOnboarding, remoteConfig } = useAppState();
  const f = remoteConfig.features;

  const items = [
    { label: t('drawerAccount'), route: '/(drawer)/account', icon: User, enabled: true },
    { label: t('drawerLocation'), route: '/(drawer)/(tabs)/map', icon: MapPin, enabled: f.safeMap },
    { label: t('drawerEmergency'), route: '/(drawer)/contacts', icon: PhoneCall, enabled: true },
    { label: t('drawerChatbot'), route: '/(drawer)/chatbot', icon: Bot, enabled: f.angelChat },
    { label: 'Peer Guard Network', route: '/(drawer)/(tabs)/peers', icon: Radio, enabled: f.peerGuard },
    { label: t('navCommunity'), route: '/(drawer)/community', icon: Users, enabled: f.community },
    { label: 'Discreet Calculator', route: '/(drawer)/calculator', icon: Calculator, enabled: f.discreetCalculator },
    { label: t('drawerSubscriptions'), route: '/(drawer)/subscriptions', icon: CircleDollarSign, enabled: true },
    { label: t('drawerSettings'), route: '/(drawer)/settings', icon: Settings, enabled: true },
    { label: t('drawerHelp'), route: '/(drawer)/help', icon: HelpCircle, enabled: true },
  ].filter((item) => item.enabled);

  return (
    <DrawerContentScrollView contentContainerStyle={styles.drawerContainer}>
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{profile.name.slice(0, 1).toUpperCase()}</Text>
        </View>
        <View>
          <Text style={styles.profileName}>{profile.name}</Text>
          <Text style={styles.profilePhone}>{profile.phone}</Text>
        </View>
      </View>

      <View style={styles.menuList}>
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Pressable
              key={item.route}
              style={styles.menuItem}
              onPress={() => {
                props.navigation.closeDrawer();
                router.push(item.route as never);
              }}
            >
              <Icon size={20} color={colors.white} />
              <Text style={styles.menuLabel}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        style={styles.logoutBtn}
        onPress={async () => {
          props.navigation.closeDrawer();
          await resetOnboarding();
          router.replace('/(onboarding)');
        }}
      >
        <LogOut size={20} color={colors.white} />
        <Text style={styles.menuLabel}>{t('drawerLogout')}</Text>
      </Pressable>
    </DrawerContentScrollView>
  );
}

export default function DrawerLayout() {
  return (
    <Drawer
      drawerContent={(props) => <NariDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: { backgroundColor: colors.drawerPlum, width: 270 },
      }}
    >
      <Drawer.Screen name="(tabs)" />
      <Drawer.Screen name="contacts" />
      <Drawer.Screen name="chatbot" />
      <Drawer.Screen name="community" />
      <Drawer.Screen name="calculator" />
      <Drawer.Screen name="subscriptions" />
      <Drawer.Screen name="settings" />
      <Drawer.Screen name="account" />
      <Drawer.Screen name="help" />
    </Drawer>
  );
}

const styles = StyleSheet.create({
  drawerContainer: {
    flex: 1,
    backgroundColor: colors.drawerPlum,
    paddingHorizontal: spacing.md,
    justifyContent: 'space-between',
    paddingBottom: spacing.xl,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.2)',
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.drawerPlum,
  },
  profileName: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  profilePhone: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
  },
  menuList: {
    flex: 1,
    paddingTop: spacing.md,
    gap: 6,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  menuLabel: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
});
