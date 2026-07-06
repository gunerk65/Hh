import { Platform } from 'react-native';
import type { IRtcEngine } from 'react-native-agora';

import { AGORA_APP_ID, hasAgoraConfig } from '../config';
import { MockVoiceEngine, type VoiceEngine, type VoiceEngineEvents } from './voice';

type AgoraModule = typeof import('react-native-agora');

let agoraModule: AgoraModule | null = null;

/**
 * Lazily load the native Agora SDK. Kept behind a runtime `require` (rather
 * than a top-level import) so bundlers that cannot resolve the native module
 * never pull it in unless a real device build actually uses this engine.
 */
function loadAgora(): AgoraModule {
  if (!agoraModule) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    agoraModule = require('react-native-agora') as AgoraModule;
  }
  return agoraModule;
}

/** Deterministically map a string user id to the numeric uid Agora expects. */
function uidFromUserId(userId: string): number {
  let hash = 0;
  for (let i = 0; i < userId.length; i += 1) {
    hash = (hash * 31 + userId.charCodeAt(i)) >>> 0;
  }
  // Keep it within the unsigned 32-bit range Agora accepts, avoiding 0.
  return hash === 0 ? 1 : hash;
}

/**
 * Real voice engine backed by Agora's RTC SDK. It is only usable in a native
 * build that bundles `react-native-agora`; on web / Expo Go the module is
 * unavailable, so `createVoiceEngine` falls back to the mock engine.
 *
 * Note: this joins with a null token, which works while the Agora project is
 * in testing mode. For production, add an App Certificate and fetch a channel
 * token from your server before calling `join`.
 */
export class AgoraVoiceEngine implements VoiceEngine {
  private engine: IRtcEngine | null = null;
  private events = new Set<VoiceEngineEvents>();

  private ensureEngine(): IRtcEngine {
    if (this.engine) return this.engine;
    const agora = loadAgora();
    const engine = agora.createAgoraRtcEngine();
    engine.initialize({ appId: AGORA_APP_ID });
    engine.enableAudio();
    engine.registerEventHandler({
      onAudioVolumeIndication: (_connection, speakers) => {
        speakers?.forEach((s) => {
          if (s.uid == null) return;
          this.events.forEach((e) => e.onSpeakingChanged?.(String(s.uid), (s.volume ?? 0) > 5));
        });
      },
    });
    engine.enableAudioVolumeIndication(300, 3, true);
    this.engine = engine;
    return engine;
  }

  async join(roomId: string, userId: string): Promise<void> {
    const agora = loadAgora();
    const engine = this.ensureEngine();
    engine.joinChannel('', roomId, uidFromUserId(userId), {
      channelProfile: agora.ChannelProfileType.ChannelProfileLiveBroadcasting,
      clientRoleType: agora.ClientRoleType.ClientRoleBroadcaster,
      publishMicrophoneTrack: true,
      autoSubscribeAudio: true,
    });
  }

  async leave(): Promise<void> {
    this.engine?.leaveChannel();
  }

  async setMuted(muted: boolean): Promise<void> {
    this.engine?.muteLocalAudioStream(muted);
  }

  subscribe(events: VoiceEngineEvents): () => void {
    this.events.add(events);
    return () => {
      this.events.delete(events);
    };
  }

  release(): void {
    this.engine?.release();
    this.engine = null;
  }
}

/**
 * Pick the best available voice engine: Agora on a native build with the SDK
 * present and an App ID configured, otherwise the offline mock engine.
 */
export function createVoiceEngine(): VoiceEngine {
  if (Platform.OS === 'web' || !hasAgoraConfig) return new MockVoiceEngine();
  try {
    loadAgora();
    return new AgoraVoiceEngine();
  } catch {
    return new MockVoiceEngine();
  }
}
