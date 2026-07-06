import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { radius, useTheme } from '../theme';

export function Avatar({
  emoji,
  size = 56,
  speaking = false,
  muted = false,
}: {
  emoji: string;
  size?: number;
  speaking?: boolean;
  muted?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.wrap,
        {
          width: size,
          height: size,
          borderRadius: radius.pill,
          backgroundColor: colors.surfaceAlt,
          borderColor: speaking ? colors.success : 'transparent',
          borderWidth: speaking ? 3 : 0,
        },
      ]}
    >
      <Text style={{ fontSize: size * 0.5 }}>{emoji}</Text>
      {muted ? (
        <View
          style={[styles.mute, { backgroundColor: colors.danger, borderColor: colors.surface }]}
        >
          <Text style={styles.muteIcon}>🔇</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mute: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  muteIcon: {
    fontSize: 9,
  },
});
