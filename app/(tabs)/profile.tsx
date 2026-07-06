import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '../../src/components/Avatar';
import { useApp } from '../../src/store/AppStore';
import { radius, spacing, useTheme } from '../../src/theme';

const AVATAR_CHOICES = ['🦊', '🐺', '🐱', '🐼', '🦄', '🐸', '🦉', '🌙', '⭐️', '🎧', '🎤', '🚀'];

export default function ProfileScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { user, rooms, updateProfile } = useApp();
  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username);
  const [bio, setBio] = useState(user.bio ?? '');
  const [avatar, setAvatar] = useState(user.avatar);
  const [saved, setSaved] = useState(false);

  // Re-sync the form when the stored profile loads/changes (e.g. async hydration on
  // launch). Resetting during render is React's recommended alternative to an effect.
  const [syncedUser, setSyncedUser] = useState(user);
  if (syncedUser !== user) {
    setSyncedUser(user);
    setName(user.name);
    setUsername(user.username);
    setBio(user.bio ?? '');
    setAvatar(user.avatar);
  }

  const hosting = rooms.filter((r) =>
    r.participants.some((p) => p.user.id === user.id && p.role === 'host')
  ).length;

  const save = () => {
    updateProfile({ name: name.trim() || 'You', username: username.trim() || 'you', bio, avatar });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: insets.bottom + spacing.xl }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Avatar emoji={avatar} size={96} />
        <Text style={[styles.name, { color: colors.text }]}>{name}</Text>
        <Text style={[styles.username, { color: colors.textMuted }]}>@{username}</Text>
        <Text style={[styles.stat, { color: colors.textMuted }]}>🎙️ {hosting} rooms hosted</Text>
      </View>

      <Text style={[styles.label, { color: colors.textMuted }]}>Avatar</Text>
      <View style={styles.avatarRow}>
        {AVATAR_CHOICES.map((emoji) => (
          <Pressable
            key={emoji}
            onPress={() => setAvatar(emoji)}
            accessibilityRole="button"
            style={[
              styles.avatarChoice,
              {
                backgroundColor: colors.surface,
                borderColor: avatar === emoji ? colors.primary : colors.border,
                borderWidth: avatar === emoji ? 2 : 1,
              },
            ]}
          >
            <Text style={{ fontSize: 24 }}>{emoji}</Text>
          </Pressable>
        ))}
      </View>

      <Field label="Display name" value={name} onChangeText={setName} placeholder="Your name" />
      <Field
        label="Username"
        value={username}
        onChangeText={setUsername}
        placeholder="username"
        autoCapitalize="none"
      />
      <Field
        label="Bio"
        value={bio}
        onChangeText={setBio}
        placeholder="Say something about yourself"
        multiline
      />

      <Pressable
        onPress={save}
        accessibilityRole="button"
        style={[styles.saveBtn, { backgroundColor: colors.primary }]}
      >
        <Text style={styles.saveText}>{saved ? 'Saved ✓' : 'Save profile'}</Text>
      </Pressable>
    </ScrollView>
  );
}

function Field({ label, ...props }: { label: string } & React.ComponentProps<typeof TextInput>) {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.textMuted}
        style={[
          styles.input,
          {
            backgroundColor: colors.surface,
            color: colors.text,
            borderColor: colors.border,
            height: props.multiline ? 90 : undefined,
            textAlignVertical: props.multiline ? 'top' : 'center',
          },
        ]}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    gap: 4,
    marginBottom: spacing.xl,
  },
  name: {
    fontSize: 22,
    fontWeight: '900',
    marginTop: spacing.sm,
  },
  username: {
    fontSize: 14,
  },
  stat: {
    fontSize: 13,
    marginTop: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  avatarRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  avatarChoice: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 15,
  },
  saveBtn: {
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  saveText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
});
