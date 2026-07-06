import { MockVoiceEngine, type VoiceEngine } from './voice';

/**
 * Web / default fallback. The Agora RTC SDK is native-only, so on web (and any
 * platform without the native module) we always use the offline mock engine.
 * The real implementation lives in `agora.native.ts`, which Metro selects
 * automatically on iOS and Android.
 */
export function createVoiceEngine(): VoiceEngine {
  return new MockVoiceEngine();
}
