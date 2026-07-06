import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { categories } from '../src/data/mockData';
import { useApp } from '../src/store/AppStore';
import { radius, spacing, useTheme } from '../src/theme';

const PICKABLE = categories.filter((c) => c !== 'All');

export default function CreateRoomScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { createRoom } = useApp();
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [category, setCategory] = useState(PICKABLE[0]);

  const canCreate = title.trim().length >= 3;

  const onCreate = () => {
    if (!canCreate) return;
    const room = createRoom({ title, topic, category });
    router.replace(`/room/${room.id}`);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{ padding: spacing.lg }}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.lead, { color: colors.textMuted }]}>
          You&apos;ll be the host. Give your room a name and let people drop in.
        </Text>

        <Text style={[styles.label, { color: colors.textMuted }]}>Room title</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Sunday morning coffee chat"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border },
          ]}
        />

        <Text style={[styles.label, { color: colors.textMuted }]}>What&apos;s it about?</Text>
        <TextInput
          value={topic}
          onChangeText={setTopic}
          placeholder="A short description of the vibe"
          placeholderTextColor={colors.textMuted}
          multiline
          style={[
            styles.input,
            {
              backgroundColor: colors.surface,
              color: colors.text,
              borderColor: colors.border,
              height: 90,
              textAlignVertical: 'top',
            },
          ]}
        />

        <Text style={[styles.label, { color: colors.textMuted }]}>Category</Text>
        <View style={styles.chips}>
          {PICKABLE.map((c) => {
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
                  }}
                >
                  {c}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={onCreate}
          disabled={!canCreate}
          accessibilityRole="button"
          style={[
            styles.createBtn,
            { backgroundColor: canCreate ? colors.primary : colors.surfaceAlt },
          ]}
        >
          <Text style={[styles.createText, { color: canCreate ? '#fff' : colors.textMuted }]}>
            🎙️ Go live
          </Text>
        </Pressable>
        {!canCreate ? (
          <Text style={[styles.hint, { color: colors.textMuted }]}>
            Enter a title of at least 3 characters.
          </Text>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  lead: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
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
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  createBtn: {
    borderRadius: radius.pill,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  createText: {
    fontSize: 16,
    fontWeight: '800',
  },
  hint: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: spacing.sm,
  },
});
