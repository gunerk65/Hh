import type { Room, User } from '../../types';
import {
  addParticipant,
  addReaction,
  countByRole,
  createRoom,
  findParticipant,
  isInRoom,
  listeners,
  moveToAudience,
  promoteToSpeaker,
  pruneReactions,
  REACTION_TTL,
  removeParticipant,
  setHandRaised,
  setMuted,
  setSpeaking,
  speakers,
  toggleHand,
  toggleMuted,
} from '../rooms';

const host: User = { id: 'h', name: 'Host', username: 'host', avatar: '🎤' };
const guest: User = { id: 'g', name: 'Guest', username: 'guest', avatar: '🦊' };

function baseRoom(): Room {
  return createRoom({ title: 'Test room', topic: 'topic', category: 'Tech', host });
}

describe('createRoom', () => {
  it('creates a room with the creator as an unmuted host', () => {
    const room = baseRoom();
    expect(room.title).toBe('Test room');
    expect(room.participants).toHaveLength(1);
    expect(room.participants[0].role).toBe('host');
    expect(room.participants[0].muted).toBe(false);
    expect(room.id).toMatch(/^room_/);
  });

  it('falls back to General when category is blank', () => {
    const room = createRoom({ title: 'x', topic: '', category: '   ', host });
    expect(room.category).toBe('General');
  });
});

describe('participants', () => {
  it('adds a listener and prevents duplicates', () => {
    let room = addParticipant(baseRoom(), guest);
    expect(isInRoom(room, guest.id)).toBe(true);
    expect(findParticipant(room, guest.id)?.role).toBe('listener');
    expect(findParticipant(room, guest.id)?.muted).toBe(true);

    room = addParticipant(room, guest);
    expect(countByRole(room, 'listener')).toBe(1);
  });

  it('removes a participant', () => {
    let room = addParticipant(baseRoom(), guest);
    room = removeParticipant(room, guest.id);
    expect(isInRoom(room, guest.id)).toBe(false);
  });
});

describe('roles and mic', () => {
  it('keeps listeners muted even when asked to unmute', () => {
    const room = addParticipant(baseRoom(), guest);
    const next = setMuted(room, guest.id, false);
    expect(findParticipant(next, guest.id)?.muted).toBe(true);
  });

  it('toggles the host mic', () => {
    const room = toggleMuted(baseRoom(), host.id);
    expect(findParticipant(room, host.id)?.muted).toBe(true);
    const back = toggleMuted(room, host.id);
    expect(findParticipant(back, host.id)?.muted).toBe(false);
  });

  it('promotes a listener to speaker and back to the audience', () => {
    let room = addParticipant(baseRoom(), guest);
    room = setHandRaised(room, guest.id, true);
    room = promoteToSpeaker(room, guest.id);
    const promoted = findParticipant(room, guest.id);
    expect(promoted?.role).toBe('speaker');
    expect(promoted?.handRaised).toBe(false);
    expect(promoted?.muted).toBe(false);
    expect(speakers(room)).toHaveLength(2);

    room = moveToAudience(room, guest.id);
    expect(findParticipant(room, guest.id)?.role).toBe('listener');
    expect(listeners(room)).toHaveLength(1);
  });

  it('only lets listeners raise a hand', () => {
    let room = toggleHand(baseRoom(), host.id);
    expect(findParticipant(room, host.id)?.handRaised).toBe(false);

    room = addParticipant(room, guest);
    room = toggleHand(room, guest.id);
    expect(findParticipant(room, guest.id)?.handRaised).toBe(true);
  });

  it('does not mark a muted participant as speaking', () => {
    let room = toggleMuted(baseRoom(), host.id); // now muted
    room = setSpeaking(room, host.id, true);
    expect(findParticipant(room, host.id)?.speaking).toBe(false);
  });
});

describe('reactions', () => {
  it('adds and expires reactions based on TTL', () => {
    const t0 = 10_000;
    let room = addReaction(baseRoom(), host.id, '👏', t0);
    expect(room.reactions).toHaveLength(1);

    room = addReaction(room, guest.id, '🔥', t0 + REACTION_TTL + 1);
    // the first reaction is now expired and pruned on insert
    expect(room.reactions).toHaveLength(1);
    expect(room.reactions[0].emoji).toBe('🔥');
  });

  it('prunes expired reactions', () => {
    const t0 = 0;
    const room = addReaction(baseRoom(), host.id, '❤️', t0);
    const pruned = pruneReactions(room, t0 + REACTION_TTL + 1);
    expect(pruned.reactions).toHaveLength(0);
  });
});
