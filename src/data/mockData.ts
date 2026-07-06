import type { Room, User } from '../types';

export const currentUser: User = {
  id: 'me',
  name: 'You',
  username: 'you',
  avatar: '🦊',
  bio: 'Exploring live audio on Wortex.',
};

const users: User[] = [
  { id: 'u1', name: 'Elif Kaya', username: 'elifk', avatar: '🎧' },
  { id: 'u2', name: 'Deniz Aydın', username: 'denizz', avatar: '🎤' },
  { id: 'u3', name: 'Mert Yılmaz', username: 'merty', avatar: '🚀' },
  { id: 'u4', name: 'Sena Demir', username: 'senad', avatar: '🌙' },
  { id: 'u5', name: 'Can Öztürk', username: 'cano', avatar: '🎹' },
  { id: 'u6', name: 'Zeynep Arı', username: 'zeynep', avatar: '🌸' },
  { id: 'u7', name: 'Baran Koç', username: 'barank', avatar: '🐺' },
  { id: 'u8', name: 'Lina Park', username: 'linap', avatar: '⭐️' },
];

export const categories = ['All', 'Music', 'Tech', 'Chill', 'Gaming', 'Language'];

export function seedRooms(): Room[] {
  return [
    {
      id: 'room_late_night',
      title: 'Late Night Lo-Fi & Chats',
      topic: 'Wind down with mellow beats and easy conversation.',
      category: 'Chill',
      createdAt: Date.now() - 1000 * 60 * 12,
      reactions: [],
      participants: [
        { user: users[3], role: 'host', muted: false, handRaised: false, speaking: true },
        { user: users[4], role: 'speaker', muted: false, handRaised: false, speaking: false },
        { user: users[0], role: 'listener', muted: true, handRaised: true, speaking: false },
        { user: users[6], role: 'listener', muted: true, handRaised: false, speaking: false },
      ],
    },
    {
      id: 'room_build_public',
      title: 'Building in Public: RN Apps',
      topic: 'Founders sharing what they shipped this week.',
      category: 'Tech',
      createdAt: Date.now() - 1000 * 60 * 40,
      reactions: [],
      participants: [
        { user: users[2], role: 'host', muted: false, handRaised: false, speaking: false },
        { user: users[1], role: 'speaker', muted: false, handRaised: false, speaking: true },
        { user: users[7], role: 'speaker', muted: true, handRaised: false, speaking: false },
        { user: users[5], role: 'listener', muted: true, handRaised: false, speaking: false },
        { user: users[0], role: 'listener', muted: true, handRaised: false, speaking: false },
      ],
    },
    {
      id: 'room_open_mic',
      title: 'Open Mic Night 🎶',
      topic: 'Sing, play, or just vibe. Raise your hand to perform.',
      category: 'Music',
      createdAt: Date.now() - 1000 * 60 * 4,
      reactions: [],
      participants: [
        { user: users[0], role: 'host', muted: false, handRaised: false, speaking: true },
        { user: users[5], role: 'speaker', muted: false, handRaised: false, speaking: false },
        { user: users[3], role: 'listener', muted: true, handRaised: true, speaking: false },
      ],
    },
    {
      id: 'room_practice_en',
      title: 'İngilizce Pratik Odası',
      topic: 'Speak English with friendly people. All levels welcome.',
      category: 'Language',
      createdAt: Date.now() - 1000 * 60 * 25,
      reactions: [],
      participants: [
        { user: users[7], role: 'host', muted: false, handRaised: false, speaking: false },
        { user: users[6], role: 'speaker', muted: false, handRaised: false, speaking: true },
        { user: users[2], role: 'listener', muted: true, handRaised: false, speaking: false },
        { user: users[4], role: 'listener', muted: true, handRaised: false, speaking: false },
      ],
    },
  ];
}
