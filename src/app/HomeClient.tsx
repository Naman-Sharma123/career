'use client';

import React, { useState, useEffect } from 'react';
import MacbookAnimation from '@/components/MacbookAnimation';
import VibrantHomepage from '@/components/VibrantHomepage';

interface HomeClientProps {
  initialHasSeenIntro: boolean;
}

export default function HomeClient({ initialHasSeenIntro }: HomeClientProps) {
  const [animationCompleted, setAnimationCompleted] = useState(initialHasSeenIntro);

  useEffect(() => {
    // Check client-side storage as a fallback
    if (!initialHasSeenIntro && typeof window !== 'undefined') {
      const seenInSession = sessionStorage.getItem('career_intro_seen') === 'true';
      if (seenInSession) {
        setAnimationCompleted(true);
      }
    }
  }, [initialHasSeenIntro]);

  const handleAnimationComplete = () => {
    setAnimationCompleted(true);
    if (typeof window !== 'undefined') {
      // Set session cookie so server knows intro was seen on refresh
      document.cookie = 'career_intro_seen=true; path=/; SameSite=Lax';
      sessionStorage.setItem('career_intro_seen', 'true');
    }
  };

  const handleReplayIntro = () => {
    setAnimationCompleted(false);
    if (typeof window !== 'undefined') {
      document.cookie = 'career_intro_seen=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      sessionStorage.removeItem('career_intro_seen');
    }
  };

  return (
    <main
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100vh',
        backgroundColor: animationCompleted ? '#45b5eb' : '#000000',
        overflow: 'hidden',
      }}
    >
      {!animationCompleted ? (
        <MacbookAnimation onComplete={handleAnimationComplete} />
      ) : (
        <VibrantHomepage onReplayIntro={handleReplayIntro} />
      )}
    </main>
  );
}
