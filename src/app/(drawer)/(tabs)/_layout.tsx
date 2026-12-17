import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Home, Map, PhoneCall, Radio } from 'lucide-react-native';
import { colors } from '../../../theme/tokens';

function TabIcon({
  focused,
  children,
}: {
  focused: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={[styles.iconPill, focused && styles.iconPillActive]}>
      {children}
    </View>
  );
}

function LiquidGlassBackground() {
  return (
    <View style={styles.glassOuter}>
      <BlurView
        intensity={70}
        tint={Platform.OS === 'ios' ? 'systemChromeMaterialLight' : 'light'}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.glassTint} />
    </View>
  );
}

export default function TabsLayout() {
  const { t } = useTranslation();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.deepMagenta,
        tabBarInactiveTintColor: 'rgba(31, 26, 36, 0.62)',
        tabBarStyle: styles.tabBar,
        tabBarBackground: () => <LiquidGlassBackground />,
        tabBarItemStyle: styles.tabItem,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('navHome'),
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <Home size={20} color={color} strokeWidth={focused ? 2.4 : 1.9} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="call"
        options={{
          title: t('navCall'),
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <PhoneCall size={20} color={color} strokeWidth={focused ? 2.4 : 1.9} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: t('navMap'),
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <Map size={20} color={color} strokeWidth={focused ? 2.4 : 1.9} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="peers"
        options={{
          title: 'Peer Guard',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <Radio size={20} color={color} strokeWidth={focused ? 2.4 : 1.9} />
            </TabIcon>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: Platform.OS === 'ios' ? 20 : 14,
    height: 70,
    borderRadius: 34,
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    paddingHorizontal: 10,
    paddingBottom: 6,
    paddingTop: 6,
    shadowColor: '#8E1342',
    shadowOpacity: 0.2,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
    elevation: 14,
  },
  glassOuter: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 34,
    overflow: 'hidden',
  },
  glassTint: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
  },
  tabItem: {
    paddingVertical: 2,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  iconPill: {
    width: 48,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
  },
});
