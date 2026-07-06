import Constants from 'expo-constants';

interface WortexExtra {
  agoraAppId?: string;
}

const extra = (Constants.expoConfig?.extra ?? {}) as WortexExtra;

/**
 * Agora App ID used to authenticate the client with Agora's servers.
 * Read from `expo.extra.agoraAppId` in app.json, with an env override
 * (`EXPO_PUBLIC_AGORA_APP_ID`) for CI/local overrides. An App ID alone is
 * enough for Agora "testing mode"; production requires an App Certificate and
 * a server that mints channel tokens.
 */
export const AGORA_APP_ID: string = process.env.EXPO_PUBLIC_AGORA_APP_ID ?? extra.agoraAppId ?? '';

export const hasAgoraConfig = AGORA_APP_ID.length > 0;
