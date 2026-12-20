'use client';

import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import { AVATAR_OPTIONS, type AvatarGender } from '@/lib/avatars';

export default function AvatarPickerModal({
  isOpen,
  selectedUrl,
  onSelect,
  onClose,
}: {
  isOpen: boolean;
  selectedUrl: string;
  onSelect: (avatarUrl: string) => void;
  onClose: () => void;
}) {
  const [filter, setFilter] = useState<'all' | AvatarGender>('all');

  if (!isOpen) return null;

  const list =
    filter === 'all'
      ? AVATAR_OPTIONS
      : AVATAR_OPTIONS.filter((a) => a.gender === filter);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1800,
        background: 'rgba(10, 12, 10, 0.65)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '520px',
          maxHeight: '88vh',
          overflowY: 'auto',
          background: '#FFFFFF',
          color: '#151714',
          borderRadius: '24px',
          padding: '22px',
          boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '16px',
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0 }}>
              Choose Your Avatar
            </h2>
            <p style={{ fontSize: '0.82rem', color: '#61665F', margin: '3px 0 0' }}>
              Pick a Boy or Girl avatar for your navbar & career profile.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close avatar picker"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              border: '1px solid #E4E3DC',
              background: '#F7F6F1',
              color: '#151714',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <X size={17} />
          </button>
        </div>

        {/* Gender Filter Pills */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          {(
            [
              { id: 'all', label: 'All (24)' },
              { id: 'boy', label: 'Boy (12)' },
              { id: 'girl', label: 'Girl (12)' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '999px',
                  border: '1px solid',
                  borderColor: active ? '#151714' : '#E4E3DC',
                  background: active ? '#E2FC55' : '#F7F6F1',
                  color: '#151714',
                  fontSize: '0.83rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Avatar Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: '12px',
          }}
        >
          {list.map((avatar) => {
            const isSelected = selectedUrl === avatar.src;
            return (
              <button
                key={avatar.id}
                type="button"
                onClick={() => {
                  onSelect(avatar.src);
                  onClose();
                }}
                style={{
                  position: 'relative',
                  padding: '8px',
                  borderRadius: '18px',
                  border: '2px solid',
                  borderColor: isSelected ? '#151714' : '#ECEBE4',
                  background: isSelected ? '#F4FDE0' : '#FAFAF7',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'transform 0.12s ease, border-color 0.12s ease',
                }}
                title={avatar.label}
              >
                <div style={{ position: 'relative', width: '100%', aspectRatio: '1 / 1' }}>
                  <img
                    src={avatar.src}
                    alt={avatar.label}
                    style={{
                      width: '100%',
                      height: '100%',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      display: 'block',
                    }}
                  />
                  {isSelected && (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        right: 0,
                        width: '22px',
                        height: '22px',
                        borderRadius: '50%',
                        background: '#151714',
                        color: '#E2FC55',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '2px solid #FFFFFF',
                      }}
                    >
                      <Check size={12} strokeWidth={3} />
                    </span>
                  )}
                </div>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    color: '#3F443D',
                    lineHeight: 1.1,
                    textAlign: 'center',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '100%',
                  }}
                >
                  {avatar.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
