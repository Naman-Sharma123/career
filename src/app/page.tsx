'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import MacbookAnimation from '@/components/MacbookAnimation';
import VibrantHomepage from '@/components/VibrantHomepage';

export default function Page() {
  const [animationCompleted, setAnimationCompleted] = useState(false);

  return (
    <main
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100vh',
        backgroundColor: animationCompleted ? '#45b5eb' : '#0a0b0e',
      }}
    >
      {/* 3D MacBook Animation: Only visible during the animation */}
      {!animationCompleted ? (
        <MacbookAnimation onComplete={() => setAnimationCompleted(true)} />
      ) : (
        /* Homepage comes ONLY when the laptop animation completes after dive-in */
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        >
          <VibrantHomepage onReplayIntro={() => setAnimationCompleted(false)} />
        </motion.div>
      )}
    </main>
  );
}
