/**
 * Voice engine abstraction.
 *
 * The app talks to rooms through this interface only, so the mock engine used
 * for the prototype can later be swapped for a real provider (Agora, LiveKit,
 * Twilio, ...) without touching the UI or the store. Implement `VoiceEngine`
 * with the provider SDK and pass it to `AppProvider` to go live.
 */
export interface VoiceEngineEvents {
  /** Fired when a remote participant starts/stops talking. */
  onSpeakingChanged?: (userId: string, speaking: boolean) => void;
}

export interface VoiceEngine {
  /** Join the audio channel for a room as the given user. */
  join(roomId: string, userId: string): Promise<void>;
  /** Leave the current audio channel. */
  leave(): Promise<void>;
  /** Mute or unmute the local microphone. */
  setMuted(muted: boolean): Promise<void>;
  /** Register event listeners; returns an unsubscribe function. */
  subscribe(events: VoiceEngineEvents): () => void;
}

/**
 * No-op engine used for the local prototype. It fulfils the contract without
 * transmitting audio, which lets the whole UI be exercised offline and in
 * tests. Speaking state for the demo is simulated by the store instead.
 */
export class MockVoiceEngine implements VoiceEngine {
  private listeners = new Set<VoiceEngineEvents>();

  async join(): Promise<void> {}

  async leave(): Promise<void> {}

  async setMuted(): Promise<void> {}

  subscribe(events: VoiceEngineEvents): () => void {
    this.listeners.add(events);
    return () => {
      this.listeners.delete(events);
    };
  }

  /** Test/helper hook to emit a speaking change to subscribers. */
  emitSpeaking(userId: string, speaking: boolean): void {
    this.listeners.forEach((l) => l.onSpeakingChanged?.(userId, speaking));
  }
}
