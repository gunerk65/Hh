# Wortex

Wortex is a **live voice-chat social app** (in the spirit of Hiya / Clubhouse) built with
[Expo](https://expo.dev) + React Native and TypeScript. Browse live rooms, hop in as a
listener, raise your hand, come up on stage as a speaker, and react in real time.

> The UI and room logic run fully offline against local mock data, so you can try the whole
> experience on web without any backend. Real-time audio is provided by an [Agora](https://www.agora.io)
> adapter that activates automatically in a native build (see [Real-time voice](#real-time-voice)).

## Features

- **Explore** live rooms with search and category filters.
- **Rooms** with a speakers stage and a listeners audience, live "who's talking" rings, and
  mute state.
- **Raise hand** as a listener; the host can invite listeners up to speak.
- **Reactions** (👏 ❤️ 😂 🔥 🎉 ✋) that float in the room.
- **Create a room** as host and go live in one tap.
- **Profile** with an editable name, username, bio, and emoji avatar.
- Light/dark theme, persisted rooms & profile via `AsyncStorage`.

## Getting started

```bash
npm install
npm run web      # run in the browser (mock voice engine)
npm run android  # or: npm run ios  (requires a dev build for real audio)
```

Requires Node `>= 22.13`.

### Scripts

| Script              | What it does                          |
| ------------------- | ------------------------------------- |
| `npm run web`       | Start Expo for web                    |
| `npm run android`   | Start Expo on Android                 |
| `npm run ios`       | Start Expo on iOS                     |
| `npm run typecheck` | `tsc --noEmit`                        |
| `npm run lint`      | ESLint (Expo config + Prettier)       |
| `npm run format`    | Prettier write                        |
| `npm test`          | Jest unit tests                       |

## Project structure

```
app/                     # expo-router routes
  _layout.tsx            # root stack + providers
  (tabs)/                # Explore + Profile tabs
  room/[id].tsx          # live room screen
  create.tsx             # create-a-room modal
src/
  components/            # Avatar, RoomCard, ParticipantTile
  data/mockData.ts       # seed users & rooms
  lib/
    rooms.ts             # pure room/participant logic (unit tested)
    voice.ts             # VoiceEngine interface + MockVoiceEngine
    agora.ts             # web/default engine factory (mock)
    agora.native.ts      # Agora engine (native only, auto-selected by Metro)
  store/AppStore.tsx     # app state, persistence, engine wiring
  theme.ts               # colors, spacing, radius
  config.ts              # reads the Agora App ID from app config
```

## Real-time voice

The app talks to audio through the `VoiceEngine` interface in `src/lib/voice.ts`, so the
transport is swappable. On web and in Expo Go the offline `MockVoiceEngine` is used. On a
native build that bundles `react-native-agora`, `agora.native.ts` provides an `AgoraVoiceEngine`
that joins the room's channel and streams microphone audio.

The Agora **App ID** is read from `expo.extra.agoraAppId` in `app.json` (overridable with the
`EXPO_PUBLIC_AGORA_APP_ID` env var). An App ID alone works while the Agora project is in
**testing mode**. For production you must:

1. Enable an **App Certificate** in the Agora console.
2. Stand up a small server that mints per-channel **tokens**.
3. Pass that token to `engine.joinChannel(...)` in `agora.native.ts`.

Because Agora is a native module, it does **not** run in Expo Go or on web — build a
[development build](https://docs.expo.dev/develop/development-builds/introduction/) to test
real audio on a device:

```bash
npx expo prebuild
npx expo run:android   # or run:ios
```
