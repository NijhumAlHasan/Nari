import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAppState } from '../state/AppStateContext';
import { colors } from '../theme/tokens';

export default function IndexGate() {
  const { ready, onboardingDone } = useAppState();

  if (!ready) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.primaryPink }}>
        <ActivityIndicator size="large" color={colors.white} />
      </View>
    );
  }

  return <Redirect href={onboardingDone ? '/(drawer)/(tabs)' : '/(onboarding)'} />;
}
