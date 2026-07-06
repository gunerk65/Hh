import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { currentUser as defaultUser, seedRooms } from '../data/mockData';
import { createVoiceEngine } from '../lib/agora';
import { type VoiceEngine } from '../lib/voice';
import * as R from '../lib/rooms';
import type { CreateRoomInput } from '../lib/rooms';
import type { Room, User } from '../types';

const ROOMS_KEY = 'wortex.rooms.v1';
const USER_KEY = 'wortex.user.v1';

interface AppState {
  ready: boolean;
  user: User;
  rooms: Room[];
  activeRoomId: string | null;
}

interface AppContextValue extends AppState {
  updateProfile: (patch: Partial<Pick<User, 'name' | 'username' | 'avatar' | 'bio'>>) => void;
  createRoom: (input: Omit<CreateRoomInput, 'host'>) => Room;
  joinRoom: (roomId: string) => void;
  leaveRoom: (roomId: string) => void;
  toggleMute: (roomId: string) => void;
  toggleHand: (roomId: string) => void;
  promote: (roomId: string, userId: string) => void;
  moveToAudience: (roomId: string, userId: string) => void;
  sendReaction: (roomId: string, emoji: string) => void;
  getRoom: (roomId: string) => Room | undefined;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({
  children,
  voiceEngine,
}: {
  children: React.ReactNode;
  voiceEngine?: VoiceEngine;
}) {
  const engine = useRef<VoiceEngine>(voiceEngine ?? createVoiceEngine());
  const [state, setState] = useState<AppState>({
    ready: false,
    user: defaultUser,
    rooms: [],
    activeRoomId: null,
  });

  // Load persisted state on mount, falling back to seed data.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [rawRooms, rawUser] = await Promise.all([
        AsyncStorage.getItem(ROOMS_KEY),
        AsyncStorage.getItem(USER_KEY),
      ]);
      if (cancelled) return;
      let rooms: Room[];
      try {
        rooms = rawRooms ? (JSON.parse(rawRooms) as Room[]) : seedRooms();
      } catch {
        rooms = seedRooms();
      }
      const user = rawUser ? (JSON.parse(rawUser) as User) : defaultUser;
      setState((s) => ({ ...s, ready: true, rooms, user }));
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist rooms & profile whenever they change (after initial load).
  useEffect(() => {
    if (!state.ready) return;
    AsyncStorage.setItem(ROOMS_KEY, JSON.stringify(state.rooms)).catch(() => {});
  }, [state.ready, state.rooms]);

  useEffect(() => {
    if (!state.ready) return;
    AsyncStorage.setItem(USER_KEY, JSON.stringify(state.user)).catch(() => {});
  }, [state.ready, state.user]);

  const patchRoom = useCallback((roomId: string, fn: (room: Room) => Room) => {
    setState((s) => ({
      ...s,
      rooms: s.rooms.map((r) => (r.id === roomId ? fn(r) : r)),
    }));
  }, []);

  // Simulate remote speakers talking so the prototype feels alive.
  useEffect(() => {
    const timer = setInterval(() => {
      setState((s) => {
        if (!s.rooms.length) return s;
        return {
          ...s,
          rooms: s.rooms.map((room) => {
            const speakers = R.speakers(room).filter((p) => p.user.id !== s.user.id);
            if (!speakers.length) return R.pruneReactions(room);
            const pick = speakers[Math.floor(Math.random() * speakers.length)];
            let next = room;
            room.participants.forEach((p) => {
              if (p.user.id === s.user.id || p.role === 'listener') return;
              const talking = p.user.id === pick.user.id && !p.muted && Math.random() > 0.35;
              if (p.speaking !== talking) next = R.setSpeaking(next, p.user.id, talking);
            });
            return R.pruneReactions(next);
          }),
        };
      });
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const value = useMemo<AppContextValue>(() => {
    return {
      ...state,
      getRoom: (roomId) => state.rooms.find((r) => r.id === roomId),
      updateProfile: (patch) => setState((s) => ({ ...s, user: { ...s.user, ...patch } })),
      createRoom: (input) => {
        const room = R.createRoom({ ...input, host: state.user });
        setState((s) => ({ ...s, rooms: [room, ...s.rooms], activeRoomId: room.id }));
        void engine.current.join(room.id, state.user.id);
        return room;
      },
      joinRoom: (roomId) => {
        patchRoom(roomId, (r) => R.addParticipant(r, state.user, 'listener'));
        setState((s) => ({ ...s, activeRoomId: roomId }));
        void engine.current.join(roomId, state.user.id);
      },
      leaveRoom: (roomId) => {
        void engine.current.leave();
        setState((s) => {
          const room = s.rooms.find((r) => r.id === roomId);
          const isHost = room && R.findParticipant(room, s.user.id)?.role === 'host';
          const rooms = isHost
            ? s.rooms.filter((r) => r.id !== roomId)
            : s.rooms.map((r) => (r.id === roomId ? R.removeParticipant(r, s.user.id) : r));
          return { ...s, rooms, activeRoomId: null };
        });
      },
      toggleMute: (roomId) => {
        setState((s) => {
          const rooms = s.rooms.map((r) => (r.id === roomId ? R.toggleMuted(r, s.user.id) : r));
          const me = rooms.find((r) => r.id === roomId);
          void engine.current.setMuted(!!R.findParticipant(me!, s.user.id)?.muted);
          return { ...s, rooms };
        });
      },
      toggleHand: (roomId) => patchRoom(roomId, (r) => R.toggleHand(r, state.user.id)),
      promote: (roomId, userId) => patchRoom(roomId, (r) => R.promoteToSpeaker(r, userId)),
      moveToAudience: (roomId, userId) => patchRoom(roomId, (r) => R.moveToAudience(r, userId)),
      sendReaction: (roomId, emoji) =>
        patchRoom(roomId, (r) => R.addReaction(r, state.user.id, emoji)),
    };
  }, [state, patchRoom]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within an AppProvider');
  return ctx;
}
