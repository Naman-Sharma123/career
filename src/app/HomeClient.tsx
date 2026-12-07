'use client';

import React, { useState } from 'react';
import VibrantHomepage from '@/components/VibrantHomepage';
import SkyeIntroLoader from '@/components/signal/SkyeIntroLoader';

interface HomeClientProps {
  initialHasSeenIntro?: boolean;
}

export default function HomeClient({ initialHasSeenIntro = false }: HomeClientProps) {
  const [loaderDone, setLoaderDone] = useState(initialHasSeenIntro);

  const handleReplayIntro = () => {
    setLoaderDone(false);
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
      {!loaderDone && <SkyeIntroLoader onComplete={() => setLoaderDone(true)} />}
      <VibrantHomepage onReplayIntro={handleReplayIntro} />
    </div>
  );
}
