'use client';

import React from 'react';
import VibrantHomepage from '@/components/VibrantHomepage';

interface HomeClientProps {
  initialHasSeenIntro?: boolean;
}

export default function HomeClient({ initialHasSeenIntro: _initialHasSeenIntro }: HomeClientProps) {
  const handleReplayIntro = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100vh',
        backgroundColor: '#0B0D0E',
      }}
    >
      <VibrantHomepage onReplayIntro={handleReplayIntro} />
    </div>
  );
}
