import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { radius, spacing, useTheme } from '../theme';
import type { Room } from '../types';
import { speakers } from '../lib/rooms';

export function RoomCard({ room, onPress }: { room: Room; onPress: () => void }) {
  const { colors } = useTheme();
  const topSpeakers = speakers(room).slice(0, 4);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open room ${room.title}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={[styles.livePill, { backgroundColor: colors.live }]}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>LIVE</Text>
        </View>
        <View style={[styles.categoryPill, { backgroundColor: colors.surfaceAlt }]}>
          <Text style={[styles.categoryText, { color: colors.textMuted }]}>{room.category}</Text>
        </View>
      </View>

      <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
        {room.title}
      </Text>
      <Text style={[styles.topic, { color: colors.textMuted }]} numberOfLines={2}>
        {room.topic}
      </Text>

      <View style={styles.footer}>
        <View style={styles.emojiRow}>
          {topSpeakers.map((p) => (
            <Text key={p.user.id} style={styles.speakerEmoji}>
              {p.user.avatar}
            </Text>
          ))}
        </View>
        <Text style={[styles.count, { color: colors.textMuted }]}>
          🎤 {speakers(room).length} · 👥 {room.participants.length}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#fff',
  },
  liveText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  categoryPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
  },
  topic: {
    fontSize: 13,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  emojiRow: {
    flexDirection: 'row',
    gap: 2,
  },
  speakerEmoji: {
    fontSize: 20,
  },
  count: {
    fontSize: 12,
    fontWeight: '600',
  },
});
