import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RoomCard } from '../../src/components/RoomCard';
import { categories } from '../../src/data/mockData';
import { useApp } from '../../src/store/AppStore';
import { radius, spacing, useTheme } from '../../src/theme';

export default function ExploreScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { rooms } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rooms.filter((r) => {
      const matchesCat = category === 'All' || r.category === category;
      const matchesQuery =
        !q || r.title.toLowerCase().includes(q) || r.topic.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [rooms, query, category]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={filtered}
        keyExtractor={(r) => r.id}
        contentContainerStyle={{
          padding: spacing.lg,
          paddingBottom: insets.bottom + 96,
        }}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={{ marginBottom: spacing.md }}>
            <Text style={[styles.heading, { color: colors.text }]}>Happening now</Text>
            <Text style={[styles.sub, { color: colors.textMuted }]}>
              Drop into a live room and start talking.
            </Text>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search rooms or topics"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.search,
                { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border },
              ]}
            />
            <View style={styles.chips}>
              {categories.map((c) => {
                const active = c === category;
                return (
                  <Pressable
                    key={c}
                    onPress={() => setCategory(c)}
                    accessibilityRole="button"
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.primary : colors.surface,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? colors.primaryText : colors.textMuted,
                        fontWeight: '700',
                        fontSize: 13,
                      }}
                    >
                      {c}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <RoomCard room={item} onPress={() => router.push(`/room/${item.id}`)} />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 40 }}>🔎</Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              No rooms match your search. Start one!
            </Text>
          </View>
        }
      />

      <Pressable
        onPress={() => router.push('/create')}
        accessibilityRole="button"
        accessibilityLabel="Start a room"
        style={[styles.fab, { backgroundColor: colors.primary, bottom: insets.bottom + 24 }]}
      >
        <Text style={styles.fabPlus}>＋</Text>
        <Text style={styles.fabText}>Start a room</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heading: {
    fontSize: 26,
    fontWeight: '900',
  },
  sub: {
    fontSize: 14,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  search: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 15,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xxl,
  },
  emptyText: {
    fontSize: 14,
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: radius.pill,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  fabPlus: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
    marginTop: -2,
  },
  fabText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '800',
  },
});
