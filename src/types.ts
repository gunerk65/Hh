export type ParticipantRole = 'host' | 'speaker' | 'listener';

export interface User {
  id: string;
  name: string;
  username: string;
  /** Emoji used as a lightweight avatar so the app needs no image assets. */
  avatar: string;
  bio?: string;
}

export interface Participant {
  user: User;
  role: ParticipantRole;
  /** Whether the participant's microphone is currently muted. */
  muted: boolean;
  /** Listener has raised their hand to request to speak. */
  handRaised: boolean;
  /** Whether the participant is actively speaking (drives the talking ring). */
  speaking: boolean;
}

export interface Reaction {
  id: string;
  userId: string;
  emoji: string;
  /** Epoch millis when the reaction was sent; used to expire it. */
  at: number;
}

export interface Room {
  id: string;
  title: string;
  topic: string;
  /** Free-form category used for filtering on the Explore screen. */
  category: string;
  participants: Participant[];
  reactions: Reaction[];
  createdAt: number;
}
