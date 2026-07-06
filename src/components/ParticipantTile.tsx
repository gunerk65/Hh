import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { spacing, useTheme } from '../theme';
import type { Participant } from '../types';
import { Avatar } from './Avatar';

export function ParticipantTile({
  participant,
  onPress,
}: {
  participant: Participant;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  const { user, role, muted, speaking, handRaised } = participant;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={styles.tile}
    >
      <View>
        <Avatar emoji={user.avatar} size={64} speaking={speaking} muted={muted} />
        {handRaised ? <Text style={styles.hand}>✋</Text> : null}
      </View>
      <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
        {user.name}
      </Text>
      {role === 'host' ? (
        <Text style={[styles.role, { color: colors.primary }]}>host</Text>
      ) : (
        <Text style={[styles.role, { color: colors.textMuted }]}>{role}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: 84,
    alignItems: 'center',
    gap: 4,
    marginBottom: spacing.md,
  },
  name: {
    fontSize: 12,
    fontWeight: '700',
    maxWidth: 84,
    textAlign: 'center',
  },
  role: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  hand: {
    position: 'absolute',
    top: -4,
    left: -4,
    fontSize: 16,
  },
});
