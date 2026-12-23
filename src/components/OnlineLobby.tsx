import React, { useState } from 'react';
import {
  Check,
  Coins,
  Compass,
  Copy,
  Globe,
  HelpCircle,
  Link2,
  Loader2,
  LogOut,
  Play,
  SlidersHorizontal,
  Sparkles,
  Swords,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { GAME_MODES } from '../constants/catalog';
import { TranslationDict } from '../i18n/translations';
import { UserAvatar } from './UserAvatar';
import {
  ChallengeRow,
  ColorPreference,
  GameModeId,
  Language,
  OnlineGameRow,
  OnlinePresenceUser,
  UserProfile,
  WorkspaceTab,
} from '../types/chess';
import { STANDARD_START_FEN } from '../utils/fenEditor';
import {
  buildRoomInviteUrl,
  loginAccount,
  registerAccount,
  signInAsGuest,
} from '../utils/supabaseClient';

interface OnlineLobbyProps {
  language: Language;
  t: TranslationDict;
  profile: UserProfile | null;
  authLoading: boolean;
  onAuthSuccess: (profile: UserProfile) => void;
  onSignOut: () => void;

  onlineUsers: OnlinePresenceUser[];
  outgoingChallenge: ChallengeRow | null;
  waitingRoom: OnlineGameRow | null;
  activeOnlineGame: OnlineGameRow | null;
  pendingInviteCode: string | null;

  lobbyColorPref: ColorPreference;
  onChangeLobbyColorPref: (pref: ColorPreference) => void;
  lobbyModeId: GameModeId;
  onChangeLobbyModeId: (modeId: GameModeId) => void;
  onShowModeRules: (modeId: GameModeId) => void;
  customLobbyFen: string;
  onResetCustomLobbyFen: () => void;
  onNavigate: (tab: WorkspaceTab) => void;

  onChallengeUser: (target: OnlinePresenceUser) => Promise<void>;
  onCancelOutgoingChallenge: () => Promise<void>;
  onCreateInviteRoom: () => Promise<void>;
  onCancelWaitingRoom: () => Promise<void>;
  onJoinRoomByCode: (code: string) => Promise<void>;
  onReturnToActiveMatch: () => void;
}

export const OnlineLobby: React.FC<OnlineLobbyProps> = ({
  language,
  t,
  profile,
  authLoading,
  onAuthSuccess,
  onSignOut,
  onlineUsers,
  outgoingChallenge,
  waitingRoom,
  activeOnlineGame,
  pendingInviteCode,
  lobbyColorPref,
  onChangeLobbyColorPref,
  lobbyModeId,
  onChangeLobbyModeId,
  onShowModeRules,
  customLobbyFen,
  onResetCustomLobbyFen,
  onNavigate,
  onChallengeUser,
  onCancelOutgoingChallenge,
  onCreateInviteRoom,
  onCancelWaitingRoom,
  onJoinRoomByCode,
  onReturnToActiveMatch,
}) => {
  const [authTab, setAuthTab] = useState<'login' | 'register'>('register');
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [roomCodeInput, setRoomCodeInput] = useState(pendingInviteCode || '');
  const [roomBusy, setRoomBusy] = useState(false);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [challengingId, setChallengingId] = useState<string | null>(null);

  const isCustomFen = customLobbyFen.trim() !== STANDARD_START_FEN;

  const mapAuthError = (msg: string): string => {
    if (msg.includes('USERNAME_TAKEN')) return t.online.errors.usernameTaken;
    if (msg.includes('INVALID_CREDENTIALS')) return t.online.errors.invalidCredentials;
    return t.online.errors.generic;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const trimmedUser = usernameInput.trim();
    if (trimmedUser.length < 2 || (authTab === 'register' && trimmedUser.length > 24)) {
      setAuthError(t.online.errors.shortUsername);
      return;
    }
    if (passwordInput.length < 6) {
      setAuthError(t.online.errors.shortPassword);
      return;
    }

    setSubmittingAuth(true);
    try {
      const prof =
        authTab === 'register'
          ? await registerAccount(trimmedUser, passwordInput, emailInput)
          : await loginAccount(trimmedUser, passwordInput);
      onAuthSuccess(prof);
    } catch (err) {
      setAuthError(mapAuthError(err instanceof Error ? err.message : String(err)));
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleGuestLogin = async () => {
    setAuthError(null);
    setSubmittingAuth(true);
    try {
      const prof = await signInAsGuest(usernameInput.trim() || undefined);
      onAuthSuccess(prof);
    } catch (err) {
      setAuthError(mapAuthError(err instanceof Error ? err.message : String(err)));
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleJoinCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomCodeInput.trim()) return;
    setRoomError(null);
    setRoomBusy(true);
    try {
      await onJoinRoomByCode(roomCodeInput.trim());
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code.includes('ROOM_NOT_FOUND')) setRoomError(t.online.errors.roomNotFound);
      else if (code.includes('ROOM_ALREADY_FULL')) setRoomError(t.online.errors.roomFull);
      else setRoomError(t.online.errors.generic);
    } finally {
      setRoomBusy(false);
    }
  };

  const handleCopyInviteLink = () => {
    if (!waitingRoom?.room_code) return;
    const link = buildRoomInviteUrl(waitingRoom.room_code);
    navigator.clipboard?.writeText(link).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    });
  };

  // ================= LOADING SESSION =================
  if (authLoading) {
    return (
      <div className="flex-1 h-full flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-zinc-400" />
      </div>
    );
  }

  // ================= NOT SIGNED IN: AUTH & 1-CLICK GUEST CARD =================
  if (!profile) {
    return (
      <div className="flex-1 h-full overflow-y-auto px-4 py-6 flex items-center justify-center">
        <div className="studio-card w-full max-w-md rounded-[28px] p-5 sm:p-7 shadow-xl space-y-5">
          {pendingInviteCode && (
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2.5 flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-300">
              <span className="font-medium">
                {t.online.pendingRoomInviteBanner}:{' '}
                <strong className="font-mono">{pendingInviteCode}</strong>
              </span>
              <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
            </div>
          )}

          <div className="space-y-1.5 text-center">
            <div className="w-11 h-11 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-2">
              <Globe className="w-5 h-5" />
            </div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">
              {t.online.signInPromptTitle}
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              {t.online.signInPromptDesc}
            </p>
          </div>

          {/* 1-Click Guest Button */}
          <button
            type="button"
            disabled={submittingAuth}
            onClick={handleGuestLogin}
            className="btn-editorial-primary w-full py-3 px-4 text-xs sm:text-sm disabled:opacity-50"
          >
            {submittingAuth ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{t.online.guestBtn}</span>
          </button>

          <div className="relative flex items-center py-0.5">
            <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
            <span className="shrink mx-3 text-[11px] uppercase tracking-wider text-zinc-400">
              или аккаунт
            </span>
            <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
          </div>

          {/* Segmented Toggle: Register vs Login */}
          <div className="grid grid-cols-2 rounded-xl p-1 bg-zinc-100 dark:bg-zinc-800/80 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setAuthTab('register');
                setAuthError(null);
              }}
              className={`py-2 rounded-lg transition ${
                authTab === 'register'
                  ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              {t.online.tabRegister}
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('login');
                setAuthError(null);
              }}
              className={`py-2 rounded-lg transition ${
                authTab === 'login'
                  ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              {t.online.tabLogin}
            </button>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                {authTab === 'register'
                  ? t.online.usernameLabel
                  : t.online.usernameOrEmailLabel}
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="Magnus77"
                className="w-full px-3 py-2 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                {t.online.passwordLabel}
              </label>
              <input
                type="password"
                required
                autoComplete={authTab === 'register' ? 'new-password' : 'current-password'}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••"
                className="w-full px-3 py-2 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {authTab === 'register' && (
              <div>
                <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                  {t.online.optionalEmailLabel}
                </label>
                <input
                  type="email"
                  autoComplete="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="player@example.com"
                  className="w-full px-3 py-2 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
                />
              </div>
            )}

            {authError && (
              <div className="p-2.5 rounded-xl text-xs bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={submittingAuth}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white transition disabled:opacity-50"
            >
              {submittingAuth ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : authTab === 'register' ? (
                <UserPlus className="w-4 h-4" />
              ) : (
                <UserCheck className="w-4 h-4" />
              )}
              <span>
                {authTab === 'register' ? t.online.registerBtn : t.online.loginBtn}
              </span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ================= SIGNED IN: FULL ONLINE LOBBY =================
  const otherOnlineUsers = onlineUsers.filter((u) => u.userId !== profile.id);

  return (
    <div className="flex-1 h-full overflow-y-auto px-3.5 py-4 sm:px-8 sm:py-7">
      <div className="max-w-5xl mx-auto space-y-4 sm:space-y-5 pb-6">
        {/* Active Match Return Banner */}
        {activeOnlineGame && activeOnlineGame.status === 'active' && (
          <div className="rounded-2xl bg-emerald-600 text-white p-4 shadow-md flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Swords className="w-5 h-5 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold truncate">
                  {activeOnlineGame.white_name || '?'} vs{' '}
                  {activeOnlineGame.black_name || '?'}
                </div>
                <div className="text-[11px] opacity-90">
                  {t.online.onlineMatchBadge}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onReturnToActiveMatch}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white text-emerald-700 hover:bg-emerald-50 shrink-0 transition"
            >
              {t.online.returnToActiveMatch}
            </button>
          </div>
        )}

        {/* Top Account & Match Settings Card */}
        <div className="studio-card rounded-[24px] p-4 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('personalize')}
                title={t.personalize.avatarsTitle}
                className="relative group focus:outline-none"
              >
                <UserAvatar
                  avatarId={profile.avatar_id}
                  username={profile.username}
                  size="lg"
                  className="group-hover:scale-105 transition-transform"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-zinc-900" />
              </button>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm sm:text-base font-bold">
                    {profile.username}
                  </span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                    {profile.elo} ELO
                  </span>
                  <span
                    title={t.chessiks.skinsSoon}
                    className="inline-flex items-center gap-1 text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#D2F66A] text-[#111218] dark:bg-[#DE8B5C]/20 dark:text-[#F4B084] dark:border dark:border-[#DE8B5C]/30"
                  >
                    <Coins className="w-3.5 h-3.5" />
                    <span>{profile.chessiks}</span>
                    <span className="font-sans font-semibold text-[11px]">
                      {t.chessiks.name}
                    </span>
                  </span>
                  {profile.is_guest && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-400">
                      {t.online.guestBadge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {t.online.subtitle} • {t.chessiks.skinsSoon}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.online.signOutBtn}</span>
            </button>
          </div>

          {/* Challenge Preferences: Mode + Color + Custom Editor FEN */}
          <div className="pt-3 border-t border-zinc-200/80 dark:border-zinc-800 space-y-3">
            {/* Game Mode Pills for Online Challenges & Rooms */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                <Compass className="w-3.5 h-3.5" />
                {t.online.modePrefLabel}:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {GAME_MODES.map((m) => {
                  const active = lobbyModeId === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onChangeLobbyModeId(m.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                        active
                          ? 'bg-[#5B4FE0] text-white dark:bg-[#CBB7FF] dark:text-[#07070A] shadow-sm'
                          : 'bg-zinc-100 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-white/[0.12]'
                      }`}
                    >
                      {m.name[language]}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => onShowModeRules(lobbyModeId)}
                  title={t.modesView.rulesHintTooltip}
                  aria-label={t.modesView.rulesHintTooltip}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-[#EFEDFC] text-[#5B4FE0] hover:bg-[#5B4FE0] hover:text-white dark:bg-white/[0.07] dark:text-[#CBB7FF] dark:hover:bg-[#CBB7FF]/20 transition"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.modesView.rulesHintTooltip}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {t.online.colorPrefLabel}:
                </span>
                <div className="inline-flex rounded-xl p-0.5 bg-zinc-100 dark:bg-zinc-800">
                  {(
                    [
                      ['w', t.controls.white],
                      ['random', t.online.colorRandom],
                      ['b', t.controls.black],
                    ] as [ColorPreference, string][]
                  ).map(([pref, label]) => (
                    <button
                      key={pref}
                      type="button"
                      onClick={() => onChangeLobbyColorPref(pref)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                        lobbyColorPref === pref
                          ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm'
                          : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {isCustomFen ? (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-300">
                  <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.online.customFenAttached}</span>
                  <button
                    type="button"
                    onClick={onResetCustomLobbyFen}
                    className="ml-1 underline hover:no-underline font-semibold"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('editor')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>{t.online.editCustomFenBtn}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Main 2-Column Lobby Grid: Who's Online + Invite Link Room */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* LEFT 3 COLS: LIVE WHO IS ONLINE NOW */}
          <div className="studio-card lg:col-span-3 rounded-[24px] p-4 sm:p-6 shadow-sm flex flex-col gap-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-500" />
                <h2 className="text-sm font-bold">{t.online.onlineNowTitle}</h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                {onlineUsers.length}
              </span>
            </div>

            {/* Outgoing Challenge Waiting Banner */}
            {outgoingChallenge && outgoingChallenge.status === 'pending' && (
              <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/25 p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs text-indigo-700 dark:text-indigo-300">
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>
                    {t.online.challengingWait}{' '}
                    <strong>{outgoingChallenge.to_username}</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onCancelOutgoingChallenge}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 transition"
                >
                  {t.online.cancelChallenge}
                </button>
              </div>
            )}

            {otherOnlineUsers.length === 0 ? (
              <div className="py-10 px-4 text-center rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {t.online.noOtherPlayersYet}
              </div>
            ) : (
              <div className="space-y-2 max-h-[360px] overflow-y-auto pr-0.5">
                {otherOnlineUsers.map((user) => {
                  const isPendingTarget =
                    outgoingChallenge?.status === 'pending' &&
                    outgoingChallenge.to_user_id === user.userId;

                  return (
                    <div
                      key={user.userId}
                      className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/50 p-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative shrink-0">
                          <UserAvatar
                            avatarId={user.avatarId}
                            username={user.username}
                            size="md"
                          />
                          <span
                            className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-white dark:ring-zinc-950 ${
                              user.status === 'playing'
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                            }`}
                          />
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs sm:text-sm font-semibold truncate">
                              {user.username}
                            </span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                              {user.elo}
                            </span>
                            {user.isGuest && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-200/60 dark:bg-zinc-800 text-zinc-500">
                                {t.online.guestBadge}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                            {user.status === 'playing'
                              ? t.online.statusPlaying
                              : t.online.statusAvailable}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={
                          Boolean(isPendingTarget) ||
                          challengingId === user.userId
                        }
                        onClick={async () => {
                          setChallengingId(user.userId);
                          try {
                            await onChallengeUser(user);
                          } finally {
                            setChallengingId(null);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white disabled:opacity-50 shrink-0 transition"
                      >
                        {challengingId === user.userId ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Swords className="w-3.5 h-3.5" />
                        )}
                        <span>{t.online.challengeBtn}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT 2 COLS: INVITE LINK & ROOM CODE */}
          <div className="studio-card lg:col-span-2 rounded-[24px] p-4 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-indigo-500" />
                <h2 className="text-sm font-bold">{t.online.inviteRoomTitle}</h2>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {t.online.inviteRoomDesc}
              </p>

              {waitingRoom && waitingRoom.room_code ? (
                <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      {t.online.waitingForOpponentTitle}
                    </span>
                    <button
                      type="button"
                      onClick={onCancelWaitingRoom}
                      className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                      title={t.online.closeRoomBtn}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                    <span className="text-[11px] text-zinc-400">
                      {t.online.roomCodeLabel}:
                    </span>
                    <span className="font-mono font-extrabold text-base tracking-widest text-zinc-900 dark:text-zinc-100">
                      {waitingRoom.room_code}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyInviteLink}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{t.controls.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{t.online.copyInviteLinkBtn}</span>
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={roomBusy}
                  onClick={async () => {
                    setRoomBusy(true);
                    setRoomError(null);
                    try {
                      await onCreateInviteRoom();
                    } catch {
                      setRoomError(t.online.errors.generic);
                    } finally {
                      setRoomBusy(false);
                    }
                  }}
                  className="btn-editorial-primary w-full py-2.5 px-4 text-xs disabled:opacity-50"
                >
                  {roomBusy ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current" />
                  )}
                  <span>{t.online.createRoomBtn}</span>
                </button>
              )}
            </div>

            {/* Join by 6-char Code */}
            <form
              onSubmit={handleJoinCode}
              className="pt-3 border-t border-zinc-200/80 dark:border-zinc-800 space-y-2"
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={10}
                  value={roomCodeInput}
                  onChange={(e) => {
                    setRoomCodeInput(e.target.value.toUpperCase());
                    setRoomError(null);
                  }}
                  placeholder={t.online.joinByCodePlaceholder}
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl font-mono text-xs uppercase tracking-wider bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={roomBusy || !roomCodeInput.trim()}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white disabled:opacity-40 transition shrink-0"
                >
                  {t.online.joinByCodeBtn}
                </button>
              </div>

              {roomError && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400">
                  {roomError}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

interface IncomingChallengeToastProps {
  challenge: ChallengeRow | null;
  language: Language;
  t: TranslationDict;
  onAccept: (c: ChallengeRow) => void;
  onDecline: (c: ChallengeRow) => void;
}

export const IncomingChallengeToast: React.FC<IncomingChallengeToastProps> = ({
  challenge,
  language,
  t,
  onAccept,
  onDecline,
}) => {
  if (!challenge) return null;
  const challengeMode = GAME_MODES.find((m) => m.id === (challenge.mode_id || 'standard'));

  return (
    <div className="fixed top-14 lg:top-4 right-3 left-3 sm:left-auto sm:w-96 z-50 rounded-2xl border border-indigo-500/40 bg-white dark:bg-zinc-900 p-4 shadow-2xl space-y-3 animate-in fade-in">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-mono font-bold text-xs shrink-0">
            {challenge.from_username.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
              {t.online.incomingChallengeTitle}
            </div>
            <div className="text-xs text-zinc-700 dark:text-zinc-200 mt-0.5">
              <strong>{challenge.from_username}</strong> ({challenge.from_elo}){' '}
              {t.online.challengesYou}
            </div>
          </div>
        </div>
      </div>

      {challengeMode && challengeMode.id !== 'standard' && (
        <div className="px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/25 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
          <Compass className="w-3 h-3 shrink-0" />
          <span>{challengeMode.name[language]}</span>
        </div>
      )}

      {challenge.is_custom_fen && (
        <div className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/25 text-[11px] font-medium text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
          <SlidersHorizontal className="w-3 h-3 shrink-0" />
          <span>{t.online.customFenAttached}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onAccept(challenge)}
          className="py-2 px-3 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition"
        >
          {t.online.acceptBtn}
        </button>
        <button
          type="button"
          onClick={() => onDecline(challenge)}
          className="py-2 px-3 rounded-xl text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
        >
          {t.online.declineBtn}
        </button>
      </div>
    </div>
  );
};
