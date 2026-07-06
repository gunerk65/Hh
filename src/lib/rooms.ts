import type { Participant, ParticipantRole, Reaction, Room, User } from '../types';

/** How long (ms) a reaction stays visible before it is pruned. */
export const REACTION_TTL = 4000;

let seq = 0;
/** Small monotonic id generator; good enough for a local prototype. */
export function makeId(prefix = 'id'): string {
  seq += 1;
  return `${prefix}_${Date.now().toString(36)}_${seq}`;
}

export function findParticipant(room: Room, userId: string): Participant | undefined {
  return room.participants.find((p) => p.user.id === userId);
}

export function isInRoom(room: Room, userId: string): boolean {
  return room.participants.some((p) => p.user.id === userId);
}

export function countByRole(room: Room, role: ParticipantRole): number {
  return room.participants.filter((p) => p.role === role).length;
}

export function speakers(room: Room): Participant[] {
  return room.participants.filter((p) => p.role === 'host' || p.role === 'speaker');
}

export function listeners(room: Room): Participant[] {
  return room.participants.filter((p) => p.role === 'listener');
}

/** Add a user to a room as a listener (no-op if already present). */
export function addParticipant(room: Room, user: User, role: ParticipantRole = 'listener'): Room {
  if (isInRoom(room, user.id)) return room;
  const participant: Participant = {
    user,
    role,
    muted: role === 'listener',
    handRaised: false,
    speaking: false,
  };
  return { ...room, participants: [...room.participants, participant] };
}

export function removeParticipant(room: Room, userId: string): Room {
  return { ...room, participants: room.participants.filter((p) => p.user.id !== userId) };
}

function mapParticipant(room: Room, userId: string, fn: (p: Participant) => Participant): Room {
  return {
    ...room,
    participants: room.participants.map((p) => (p.user.id === userId ? fn(p) : p)),
  };
}

/** Toggle (or set) a participant's mute state. Listeners are always muted. */
export function setMuted(room: Room, userId: string, muted: boolean): Room {
  return mapParticipant(room, userId, (p) =>
    p.role === 'listener' ? { ...p, muted: true } : { ...p, muted }
  );
}

export function toggleMuted(room: Room, userId: string): Room {
  const p = findParticipant(room, userId);
  if (!p) return room;
  return setMuted(room, userId, !p.muted);
}

/** Listener raises/lowers their hand to request to speak. */
export function setHandRaised(room: Room, userId: string, raised: boolean): Room {
  return mapParticipant(room, userId, (p) =>
    p.role === 'listener' ? { ...p, handRaised: raised } : p
  );
}

export function toggleHand(room: Room, userId: string): Room {
  const p = findParticipant(room, userId);
  if (!p) return room;
  return setHandRaised(room, userId, !p.handRaised);
}

/** Promote a listener to speaker (e.g. host accepts a raised hand). */
export function promoteToSpeaker(room: Room, userId: string): Room {
  return mapParticipant(room, userId, (p) =>
    p.role === 'listener' ? { ...p, role: 'speaker', handRaised: false, muted: false } : p
  );
}

/** Move a speaker back to the audience. */
export function moveToAudience(room: Room, userId: string): Room {
  return mapParticipant(room, userId, (p) =>
    p.role === 'speaker' ? { ...p, role: 'listener', muted: true, speaking: false } : p
  );
}

export function setSpeaking(room: Room, userId: string, speaking: boolean): Room {
  return mapParticipant(room, userId, (p) => ({ ...p, speaking: speaking && !p.muted }));
}

/** Append a reaction, dropping any that have expired relative to `now`. */
export function addReaction(room: Room, userId: string, emoji: string, now = Date.now()): Room {
  const reaction: Reaction = { id: makeId('rx'), userId, emoji, at: now };
  const fresh = room.reactions.filter((r) => now - r.at < REACTION_TTL);
  return { ...room, reactions: [...fresh, reaction] };
}

export function pruneReactions(room: Room, now = Date.now()): Room {
  const fresh = room.reactions.filter((r) => now - r.at < REACTION_TTL);
  return fresh.length === room.reactions.length ? room : { ...room, reactions: fresh };
}

export interface CreateRoomInput {
  title: string;
  topic: string;
  category: string;
  host: User;
}

export function createRoom(input: CreateRoomInput): Room {
  const host: Participant = {
    user: input.host,
    role: 'host',
    muted: false,
    handRaised: false,
    speaking: false,
  };
  return {
    id: makeId('room'),
    title: input.title.trim(),
    topic: input.topic.trim(),
    category: input.category.trim() || 'General',
    participants: [host],
    reactions: [],
    createdAt: Date.now(),
  };
}
