import React from 'react';
import { getAvatarDef } from '../constants/avatars';
import { AvatarId } from '../types/chess';
import { PieceSvg } from './ChessPieces';

interface UserAvatarProps {
  avatarId?: AvatarId | string | null;
  username?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<UserAvatarProps['size']>, string> = {
  xs: 'w-5 h-5 rounded-md text-[9px]',
  sm: 'w-7 h-7 rounded-lg text-[10px]',
  md: 'w-10 h-10 rounded-xl text-xs',
  lg: 'w-12 h-12 rounded-2xl text-sm',
};

export const UserAvatar: React.FC<UserAvatarProps> = ({
  avatarId,
  username,
  size = 'md',
  className = '',
}) => {
  const def = getAvatarDef(avatarId);
  const initials = (username || 'C+').trim().slice(0, 2).toUpperCase();

  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 ring-1 overflow-hidden select-none font-mono font-bold text-[#5B4FE0] dark:text-[#CBB7FF] ${SIZE_CLASSES[size]} ${def.bgClass} ${def.ringClass} ${className}`}
    >
      {def.image ? (
        <img
          src={def.image}
          alt={def.name.en}
          className="w-full h-full object-cover"
        />
      ) : def.piece ? (
        <PieceSvg piece={def.piece} className="w-[78%] h-[78%]" />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
};
