'use client';

import React, { useState } from 'react';
import VibrantHomepage from '@/components/VibrantHomepage';
import SkyeIntroLoader from '@/components/signal/SkyeIntroLoader';

// In-memory flag for the current browser tab session:
// • Plays the intro loader ONCE on fresh startup / full page reload (warming jobs, facets & routes!)
// • Stays false on client-side navigation (/jobs → /, /profile → /, etc.) so jumping home is instant with NO loader!
let hasPlayedIntroThisLoad = false;

interface HomeClientProps {
  initialHasSeenIntro?: boolean;
}

export default function HomeClient({ initialHasSeenIntro = false }: HomeClientProps) {
  const [loaderDone, setLoaderDone] = useState(
    () => hasPlayedIntroThisLoad || initialHasSeenIntro
  );

  const handleComplete = () => {
    hasPlayedIntroThisLoad = true;
    setLoaderDone(true);
  };

  const handleReplayIntro = () => {
    hasPlayedIntroThisLoad = false;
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
      {!loaderDone && <SkyeIntroLoader onComplete={handleComplete} />}
      <VibrantHomepage onReplayIntro={handleReplayIntro} />
    </div>
  );
}
