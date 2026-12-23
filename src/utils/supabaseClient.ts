import { createClient } from '@supabase/supabase-js';
import {
  AvatarId,
  ChallengeRow,
  ColorPreference,
  GameModeId,
  OnlineGameRow,
  PieceColor,
  SerializedMove,
  UserProfile,
} from '../types/chess';
import { STANDARD_START_FEN } from './fenEditor';

export const SUPABASE_URL = 'https://jtkbgootnxhdytifolhg.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY =
  'sb_publishable_jzzP1CGY3CoK6m77zl3XEQ_asCkrGxT';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export function nickToSyntheticEmail(username: string): string {
  const clean = username.trim().toLowerCase();
  const bytes = new TextEncoder().encode(clean);
  let hex = '';
  for (const b of bytes) {
    hex += b.toString(16).padStart(2, '0');
  }
  return `u_${hex}@players.chessplus.app`;
}

export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, elo, chessiks, avatar_id, is_guest, games_played, games_won')
    .eq('id', userId)
    .maybeSingle();

  if (error || !data) return null;
  return {
    ...(data as UserProfile),
    chessiks: typeof data.chessiks === 'number' ? data.chessiks : 0,
    avatar_id: (data.avatar_id as AvatarId) || 'piece-knight',
  };
}

export async function updateUserAvatar(
  userId: string,
  avatarId: AvatarId
): Promise<boolean> {
  const { error } = await supabase
    .from('profiles')
    .update({ avatar_id: avatarId })
    .eq('id', userId);

  if (error) {
    console.warn('[Avatar] Failed to save avatar:', error.message);
    return false;
  }
  return true;
}

export async function awardBotWinChessiks(
  botId: string,
  modeId: GameModeId = 'standard'
): Promise<{ awarded: number; newBalance: number } | null> {
  const { data, error } = await supabase.rpc('award_bot_win_chessiks', {
    p_bot_id: botId,
    p_mode_id: modeId,
  });

  if (error || !data) {
    console.warn('[Chessiks] Failed to award bot win:', error?.message);
    return null;
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return null;
  return {
    awarded: Number(row.awarded) || 0,
    newBalance: Number(row.new_balance) || 0,
  };
}

export async function fetchUnlockedItems(userId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('user_unlocked_items')
    .select('item_id')
    .eq('user_id', userId);

  if (error || !data) return [];
  return data.map((row) => String(row.item_id));
}

export async function purchasePersonalizationItem(itemId: string): Promise<{
  purchased: boolean;
  alreadyOwned: boolean;
  newBalance: number;
  itemId: string;
}> {
  const { data, error } = await supabase.rpc('purchase_personalization_item', {
    p_item_id: itemId,
  });

  if (error) {
    throw new Error(error.message || 'PURCHASE_FAILED');
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) {
    throw new Error('PURCHASE_FAILED');
  }

  return {
    purchased: Boolean(row.purchased),
    alreadyOwned: Boolean(row.already_owned),
    newBalance: Number(row.new_balance) || 0,
    itemId: String(row.item_id),
  };
}

export async function registerAccount(
  username: string,
  password: string,
  optionalEmail?: string
): Promise<UserProfile> {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/quick-auth`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_PUBLISHABLE_KEY,
    },
    body: JSON.stringify({
      action: 'register',
      username: username.trim(),
      password,
      email: optionalEmail?.trim() || '',
    }),
  });

  const payload = await res.json();
  if (!res.ok) {
    throw new Error(payload?.error || 'REGISTRATION_FAILED');
  }

  const { data: signInData, error: signInErr } =
    await supabase.auth.signInWithPassword({
      email: payload.email,
      password,
    });

  if (signInErr || !signInData.user) {
    throw new Error(signInErr?.message || 'SIGNIN_FAILED');
  }

  const profile = await fetchUserProfile(signInData.user.id);
  if (!profile) throw new Error('PROFILE_NOT_FOUND');
  return profile;
}

export async function loginAccount(
  identifier: string,
  password: string
): Promise<UserProfile> {
  const trimmed = identifier.trim();
  const email = trimmed.includes('@')
    ? trimmed.toLowerCase()
    : nickToSyntheticEmail(trimmed);

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    throw new Error('INVALID_CREDENTIALS');
  }

  const profile = await fetchUserProfile(data.user.id);
  if (!profile) throw new Error('PROFILE_NOT_FOUND');
  return profile;
}

export async function signInAsGuest(optionalNickname?: string): Promise<UserProfile> {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/quick-auth`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_PUBLISHABLE_KEY,
    },
    body: JSON.stringify({
      action: 'guest',
      username: optionalNickname?.trim() || '',
    }),
  });

  const payload = await res.json();
  if (!res.ok) {
    throw new Error(payload?.error || 'GUEST_CREATION_FAILED');
  }

  const { data: signInData, error: signInErr } =
    await supabase.auth.signInWithPassword({
      email: payload.email,
      password: payload.password,
    });

  if (signInErr || !signInData.user) {
    throw new Error(signInErr?.message || 'GUEST_SIGNIN_FAILED');
  }

  const profile = await fetchUserProfile(signInData.user.id);
  if (!profile) throw new Error('PROFILE_NOT_FOUND');
  return profile;
}

export async function signOutAccount(): Promise<void> {
  await supabase.auth.signOut();
}

function generateRoomCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}

function extractTurnFromFen(fen: string): PieceColor {
  const parts = fen.trim().split(/\s+/);
  return parts[1] === 'b' ? 'b' : 'w';
}

export function buildRoomInviteUrl(roomCode: string): string {
  const url = new URL(window.location.href);
  url.searchParams.set('room', roomCode);
  return url.toString();
}

export async function createInviteRoom(
  creator: UserProfile,
  colorPref: ColorPreference,
  startFen: string = STANDARD_START_FEN,
  modeId: GameModeId = 'standard'
): Promise<OnlineGameRow> {
  const creatorColor: PieceColor =
    colorPref === 'random'
      ? Math.random() < 0.5
        ? 'w'
        : 'b'
      : colorPref;

  const roomCode = generateRoomCode();
  const initialTurn = extractTurnFromFen(startFen);

  const insertPayload = {
    room_code: roomCode,
    mode_id: modeId,
    creator_id: creator.id,
    white_id: creatorColor === 'w' ? creator.id : null,
    black_id: creatorColor === 'b' ? creator.id : null,
    white_name: creatorColor === 'w' ? creator.username : null,
    black_name: creatorColor === 'b' ? creator.username : null,
    start_fen: startFen,
    current_fen: startFen,
    moves_json: [] as SerializedMove[],
    turn: initialTurn,
    status: 'waiting',
  };

  const { data, error } = await supabase
    .from('online_games')
    .insert(insertPayload)
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'CREATE_ROOM_FAILED');
  }

  return data as OnlineGameRow;
}

export async function joinInviteRoomByCode(
  rawCode: string,
  joiner: UserProfile
): Promise<OnlineGameRow> {
  const code = rawCode.trim().toUpperCase();
  const { data: room, error: findErr } = await supabase
    .from('online_games')
    .select('*')
    .eq('room_code', code)
    .maybeSingle();

  if (findErr || !room) {
    throw new Error('ROOM_NOT_FOUND');
  }

  const typedRoom = room as OnlineGameRow;

  // Already seated in this room -> reconnect seamlessly
  if (typedRoom.white_id === joiner.id || typedRoom.black_id === joiner.id) {
    return typedRoom;
  }

  if (typedRoom.status !== 'waiting') {
    throw new Error('ROOM_ALREADY_FULL');
  }

  const assignWhite = typedRoom.white_id === null;
  const updateFields = assignWhite
    ? {
        white_id: joiner.id,
        white_name: joiner.username,
        status: 'active',
        updated_at: new Date().toISOString(),
      }
    : {
        black_id: joiner.id,
        black_name: joiner.username,
        status: 'active',
        updated_at: new Date().toISOString(),
      };

  const { data: updated, error: updateErr } = await supabase
    .from('online_games')
    .update(updateFields)
    .eq('id', typedRoom.id)
    .select('*')
    .single();

  if (updateErr || !updated) {
    throw new Error(updateErr?.message || 'JOIN_ROOM_FAILED');
  }

  return updated as OnlineGameRow;
}

export async function sendChallenge(
  fromProfile: UserProfile,
  toUser: { userId: string; username: string },
  colorPref: ColorPreference,
  startFen: string = STANDARD_START_FEN,
  modeId: GameModeId = 'standard'
): Promise<ChallengeRow> {
  const isCustom = modeId !== 'chess960' && startFen.trim() !== STANDARD_START_FEN;
  const { data, error } = await supabase
    .from('challenges')
    .insert({
      mode_id: modeId,
      from_user_id: fromProfile.id,
      from_username: fromProfile.username,
      from_elo: fromProfile.elo,
      to_user_id: toUser.userId,
      to_username: toUser.username,
      challenger_color: colorPref,
      start_fen: startFen,
      is_custom_fen: isCustom,
      status: 'pending',
    })
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'CHALLENGE_FAILED');
  }

  return data as ChallengeRow;
}

export async function acceptChallengeAndCreateGame(
  challenge: ChallengeRow,
  acceptor: UserProfile
): Promise<OnlineGameRow> {
  const challengerColor: PieceColor =
    challenge.challenger_color === 'random'
      ? Math.random() < 0.5
        ? 'w'
        : 'b'
      : challenge.challenger_color;

  const whiteId =
    challengerColor === 'w' ? challenge.from_user_id : acceptor.id;
  const blackId =
    challengerColor === 'b' ? challenge.from_user_id : acceptor.id;
  const whiteName =
    challengerColor === 'w' ? challenge.from_username : acceptor.username;
  const blackName =
    challengerColor === 'b' ? challenge.from_username : acceptor.username;

  const initialTurn = extractTurnFromFen(challenge.start_fen);

  const { data: game, error: gameErr } = await supabase
    .from('online_games')
    .insert({
      mode_id: challenge.mode_id || 'standard',
      creator_id: acceptor.id,
      white_id: whiteId,
      black_id: blackId,
      white_name: whiteName,
      black_name: blackName,
      start_fen: challenge.start_fen,
      current_fen: challenge.start_fen,
      moves_json: [] as SerializedMove[],
      turn: initialTurn,
      status: 'active',
    })
    .select('*')
    .single();

  if (gameErr || !game) {
    throw new Error(gameErr?.message || 'GAME_CREATE_FAILED');
  }

  await supabase
    .from('challenges')
    .update({ status: 'accepted', game_id: game.id })
    .eq('id', challenge.id);

  return game as OnlineGameRow;
}

export async function updateChallengeStatus(
  challengeId: string,
  status: 'declined' | 'cancelled'
): Promise<void> {
  await supabase.from('challenges').update({ status }).eq('id', challengeId);
}

export async function fetchOnlineGameById(
  gameId: string
): Promise<OnlineGameRow | null> {
  const { data, error } = await supabase
    .from('online_games')
    .select('*')
    .eq('id', gameId)
    .maybeSingle();

  if (error || !data) return null;
  return data as OnlineGameRow;
}

export async function persistOnlineMove(
  gameId: string,
  nextFen: string,
  nextMoves: SerializedMove[],
  nextTurn: PieceColor,
  finishInfo?: {
    resultText: string;
    winReason: string;
    winnerColor: 'w' | 'b' | 'draw';
  }
): Promise<void> {
  const updatePayload: Record<string, unknown> = {
    current_fen: nextFen,
    moves_json: nextMoves,
    turn: nextTurn,
    updated_at: new Date().toISOString(),
  };

  if (finishInfo) {
    updatePayload.status = 'finished';
    updatePayload.result_text = finishInfo.resultText;
    updatePayload.win_reason = finishInfo.winReason;
    updatePayload.winner_color = finishInfo.winnerColor;
  }

  await supabase.from('online_games').update(updatePayload).eq('id', gameId);
}

export async function resignOnlineGame(
  gameId: string,
  resigningColor: PieceColor
): Promise<void> {
  const winnerColor: 'w' | 'b' = resigningColor === 'w' ? 'b' : 'w';
  const resultText = winnerColor === 'w' ? '1-0' : '0-1';

  await supabase
    .from('online_games')
    .update({
      status: 'finished',
      result_text: resultText,
      win_reason: 'resign',
      winner_color: winnerColor,
      updated_at: new Date().toISOString(),
    })
    .eq('id', gameId);
}
