import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ParticipantTile } from '../../src/components/ParticipantTile';
import { useApp } from '../../src/store/AppStore';
import { findParticipant, listeners, speakers } from '../../src/lib/rooms';
import { radius, spacing, useTheme } from '../../src/theme';

const REACTIONS = ['👏', '❤️', '😂', '🔥', '🎉', '✋'];

export default function RoomScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getRoom, user, joinRoom, leaveRoom, toggleMute, toggleHand, promote, sendReaction } =
    useApp();

  const room = getRoom(id);

  // Auto-join as a listener when entering a room we're not part of yet.
  useEffect(() => {
    if (room && !findParticipant(room, user.id)) joinRoom(room.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const me = room ? findParticipant(room, user.id) : undefined;
  const isSpeaker = me?.role === 'host' || me?.role === 'speaker';
  const isHost = me?.role === 'host';

  const activeReactions = useMemo(() => room?.reactions ?? [], [room]);

  if (!room) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text, fontSize: 16 }}>This room has ended.</Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: spacing.md }}>
          <Text style={{ color: colors.primary, fontWeight: '700' }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const leave = () => {
    leaveRoom(room.id);
    router.back();
  };

  // Leave the room screen without leaving the room itself; the room stays live.
  const minimize = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const onListenerPress = (userId: string, handRaised: boolean) => {
    if (isHost && handRaised) {
      Alert.alert('Invite to speak?', 'Bring this listener up on stage.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Invite', onPress: () => promote(room.id, userId) },
      ]);
    }
  };

  return (
    <View
      style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}
    >
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.topBar}>
        <View style={{ flex: 1 }}>
          <View style={styles.livePill}>
            <View style={[styles.liveDot, { backgroundColor: colors.live }]} />
            <Text style={[styles.liveText, { color: colors.live }]}>LIVE · {room.category}</Text>
          </View>
          <Text style={[styles.title, { color: colors.text }]}>{room.title}</Text>
        </View>
        <Pressable onPress={minimize} accessibilityLabel="Minimize" style={styles.iconBtn}>
          <Text style={{ fontSize: 20, color: colors.textMuted }}>▽</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 160 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.topic, { color: colors.textMuted }]}>{room.topic}</Text>

        <Text style={[styles.section, { color: colors.text }]}>
          Speakers · {speakers(room).length}
        </Text>
        <View style={styles.grid}>
          {speakers(room).map((p) => (
            <ParticipantTile key={p.user.id} participant={p} />
          ))}
        </View>

        <Text style={[styles.section, { color: colors.text }]}>
          Listeners · {listeners(room).length}
        </Text>
        <View style={styles.grid}>
          {listeners(room).map((p) => (
            <ParticipantTile
              key={p.user.id}
              participant={p}
              onPress={
                isHost && p.handRaised ? () => onListenerPress(p.user.id, p.handRaised) : undefined
              }
            />
          ))}
          {listeners(room).length === 0 ? (
            <Text style={{ color: colors.textMuted, fontSize: 13 }}>No listeners yet.</Text>
          ) : null}
        </View>
      </ScrollView>

      {/* Floating reactions */}
      <View pointerEvents="none" style={[styles.reactionsLayer, { bottom: insets.bottom + 120 }]}>
        {activeReactions.slice(-6).map((r) => (
          <Text key={r.id} style={styles.floatReaction}>
            {r.emoji}
          </Text>
        ))}
      </View>

      {/* Control bar */}
      <View
        style={[
          styles.controls,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            paddingBottom: insets.bottom + spacing.sm,
          },
        ]}
      >
        <View style={styles.reactionRow}>
          {REACTIONS.map((emoji) => (
            <Pressable
              key={emoji}
              onPress={() => sendReaction(room.id, emoji)}
              accessibilityLabel={`React ${emoji}`}
              style={[styles.reactionBtn, { backgroundColor: colors.surfaceAlt }]}
            >
              <Text style={{ fontSize: 20 }}>{emoji}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.actionRow}>
          <Pressable
            onPress={leave}
            accessibilityRole="button"
            style={[styles.leaveBtn, { backgroundColor: colors.surfaceAlt }]}
          >
            <Text style={[styles.leaveText, { color: colors.danger }]}>Leave quietly</Text>
          </Pressable>

          {isSpeaker ? (
            <Pressable
              onPress={() => toggleMute(room.id)}
              accessibilityRole="button"
              accessibilityLabel={me?.muted ? 'Unmute' : 'Mute'}
              style={[
                styles.micBtn,
                { backgroundColor: me?.muted ? colors.surfaceAlt : colors.primary },
              ]}
            >
              <Text style={[styles.micText, { color: me?.muted ? colors.text : '#fff' }]}>
                {me?.muted ? '🔇  Muted' : '🎤  Live'}
              </Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => toggleHand(room.id)}
              accessibilityRole="button"
              style={[
                styles.micBtn,
                { backgroundColor: me?.handRaised ? colors.primary : colors.surfaceAlt },
              ]}
            >
              <Text style={[styles.micText, { color: me?.handRaised ? '#fff' : colors.text }]}>
                {me?.handRaised ? '✋  Hand raised' : '✋  Raise hand'}
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  iconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4 },
  liveText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  title: { fontSize: 22, fontWeight: '900' },
  topic: { fontSize: 14, lineHeight: 20, marginBottom: spacing.lg },
  section: {
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  reactionsLayer: {
    position: 'absolute',
    right: spacing.xl,
    flexDirection: 'row',
    gap: 6,
  },
  floatReaction: { fontSize: 26 },
  controls: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  reactionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  reactionBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  leaveBtn: {
    flex: 1,
    borderRadius: radius.pill,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leaveText: { fontSize: 15, fontWeight: '800' },
  micBtn: {
    flex: 1.4,
    borderRadius: radius.pill,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micText: { fontSize: 15, fontWeight: '800' },
});
