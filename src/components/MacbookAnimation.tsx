'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';

interface MacbookAnimationProps {
  onComplete?: () => void;
}

/* ──────────────────────────────────────────────────────────
   1. PURE CODE: MacBook Lid Exterior (Back Face)
   Space Gray aluminum with polished specular Apple logo
────────────────────────────────────────────────────────── */
function MacbookLidExterior() {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        borderRadius: '16px',
        backgroundColor: '#52545a',
        background: 'linear-gradient(135deg, #a3a6ab 0%, #767980 45%, #595b60 75%, #424448 100%)',
        boxShadow: `
          inset 0 1.5px 2px rgba(255, 255, 255, 0.45),
          inset 0 -2px 3px rgba(0, 0, 0, 0.6),
          0 10px 30px rgba(0, 0, 0, 0.5)
        `,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Metallic specular sheen reflection */}
      <div
        style={{
          position: 'absolute',
          top: '-50%',
          left: '-50%',
          width: '200%',
          height: '200%',
          background: 'linear-gradient(115deg, transparent 40%, rgba(255, 255, 255, 0.2) 50%, transparent 60%)',
          pointerEvents: 'none',
        }}
      />

      {/* Polished Mirror-Finish Apple Logo */}
      <svg
        viewBox="0 0 170 170"
        style={{
          width: '72px',
          height: '72px',
          zIndex: 5,
          filter: 'drop-shadow(0 2px 5px rgba(0, 0, 0, 0.5))',
        }}
      >
        <defs>
          <linearGradient id="appleLogoMirrorChrome" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#25272c" />
            <stop offset="45%" stopColor="#121316" />
            <stop offset="70%" stopColor="#32343a" />
            <stop offset="100%" stopColor="#08090b" />
          </linearGradient>
        </defs>
        {/* Apple Leaf */}
        <path
          d="M102.7 28.3c-6.2 7.5-5.2 16.6-5.2 16.6s7.5 1 13.7-6.5c6.2-7.5 5.2-16.6 5.2-16.6s-7.5-1-13.7 6.5z"
          fill="url(#appleLogoMirrorChrome)"
        />
        {/* Apple Body with Bite */}
        <path
          d="M113.4 67.1c-8.9-0.5-16.5 5-20.7 5-4.3 0-10.8-4.7-17.8-4.5-9.2 0.2-17.7 5.4-22.4 13.6-9.6 16.6-2.5 41.2 6.8 54.6 4.5 6.6 9.9 13.9 17 13.7 6.8-0.3 9.4-4.4 17.7-4.4 8.2 0 10.5 4.4 17.7 4.2 7.3-0.2 11.9-6.7 16.3-13.2 5.2-7.6 7.3-15 7.4-15.3-0.2-0.1-14.3-5.5-14.5-21.8-0.2-13.7 11.2-20.2 11.7-20.6-6.4-9.4-16.3-10.5-19.8-10.7z"
          fill="url(#appleLogoMirrorChrome)"
        />
      </svg>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────
   2. MacBook Display Wallpaper: laptop.webp
   Camera notch, screen bezels, and the showcase wallpaper
────────────────────────────────────────────────────────── */
function MacbookDisplayWallpaper({ isDiving }: { isDiving: boolean }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        borderRadius: '16px',
        backgroundColor: '#050608',
        padding: '7px 7px 10px 7px',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        boxShadow: 'inset 0 0 0 1px rgba(255, 255, 255, 0.15)',
        overflow: 'hidden',
      }}
    >
      {/* Top Camera Notch */}
      <motion.div
        animate={{ opacity: isDiving ? 0 : 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        style={{
          position: 'absolute',
          top: '7px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '76px',
          height: '17px',
          backgroundColor: '#050608',
          borderRadius: '0 0 7px 7px',
          zIndex: 30,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: '5px',
            height: '5px',
            borderRadius: '50%',
            backgroundColor: '#111827',
            boxShadow: 'inset 0 0 2px #38bdf8',
          }}
        />
      </motion.div>

      {/* Screen Canvas: Displaying /images/laptop.webp */}
      <div
        style={{
          flex: 1,
          borderRadius: '10px',
          overflow: 'hidden',
          position: 'relative',
          backgroundColor: '#000000',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Image
          src="/images/laptop.webp"
          alt="Laptop Screen Display"
          fill
          priority
          unoptimized
          sizes="100vw"
          style={{
            objectFit: 'contain',
            objectPosition: 'center',
            backgroundColor: '#000000',
            filter: isDiving ? 'blur(3px)' : 'none',
            transition: 'filter 0.5s ease-in',
          }}
        />

        {/* Cinematic Motion Blur & Depth Vignette during Dive */}
        <motion.div
          animate={{
            opacity: isDiving ? 1 : 0,
          }}
          transition={{ duration: 0.5, ease: 'easeIn' }}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at center, rgba(69, 181, 235, 0.2) 0%, rgba(0, 0, 0, 0.75) 75%)',
            pointerEvents: 'none',
            zIndex: 5,
          }}
        />
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────
   3. MAIN COMPONENT: Flawless 3D MacBook Animation
   Opens smoothly → showcases → fast continuous dive → straight into homepage!
   Clean full screen with NO buttons.
────────────────────────────────────────────────────────── */
export default function MacbookAnimation({ onComplete }: MacbookAnimationProps) {
  // Step: 0 = closed isometric, 1 = opened front & center, 2 = diving into screen
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  useEffect(() => {
    // Step 1: Smoothly rotate to center and open the laptop
    const openTimer = setTimeout(() => {
      setStep(1);
    }, 350);

    // Step 2: Continuous fast dive into the screen without stalling
    const diveTimer = setTimeout(() => {
      setStep(2);
    }, 3000);

    // Step 3: Switch directly into homepage right as dive finishes (zero pause or stutter)
    const completeTimer = setTimeout(() => {
      if (onCompleteRef.current) onCompleteRef.current();
    }, 3750);

    return () => {
      clearTimeout(openTimer);
      clearTimeout(diveTimer);
      clearTimeout(completeTimer);
    };
  }, []);

  const isDiving = step === 2;
  const isOpened = step >= 1;

  return (
    <motion.div
      animate={{
        backgroundColor: '#000000',
      }}
      style={{
        width: '100vw',
        height: '100vh',
        backgroundColor: '#000000',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        perspective: '1300px',
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        userSelect: 'none',
      }}
    >
      {/* ── 3D Scene Container ── */}
      <motion.div
        style={{
          width: 'clamp(320px, 64vmin, 640px)',
          aspectRatio: '16 / 10.5',
          position: 'relative',
          transformStyle: 'preserve-3d',
        }}
        initial={{ scale: 0.88, rotateY: -35, rotateX: 18, y: 0 }}
        animate={{
          scale: isDiving ? 5.5 : isOpened ? 1 : 0.88,
          rotateY: isOpened ? 0 : -35,
          rotateX: isOpened ? 0 : 18,
          y: isDiving ? '20%' : '0%', // Keeps the display center locked to screen center during zoom
        }}
        transition={{
          scale: {
            duration: isDiving ? 0.8 : 2.8,
            ease: isDiving ? [0.45, 0, 0.2, 1] : [0.37, 0, 0.63, 1],
          },
          rotateY: { duration: 2.8, ease: [0.37, 0, 0.63, 1] },
          rotateX: { duration: 2.8, ease: [0.37, 0, 0.63, 1] },
          y: {
            duration: isDiving ? 0.8 : 2.8,
            ease: isDiving ? [0.45, 0, 0.2, 1] : [0.37, 0, 0.63, 1],
          },
        }}
      >
        {/* ── PHYSICAL HINGE CYLINDER (Solid Black Aluminum) ── */}
        <motion.div
          animate={{ opacity: isDiving ? 0 : 1 }}
          transition={{ duration: 0.4 }}
          style={{
            position: 'absolute',
            top: '100%',
            left: '8%',
            width: '84%',
            height: '8px',
            transform: 'translateY(-4px) translateZ(0px)',
            backgroundColor: '#121316',
            borderRadius: '4px',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.9), inset 0 1px 1px rgba(255, 255, 255, 0.25)',
            zIndex: 15,
            pointerEvents: 'none',
          }}
        />

        {/* ── LAPTOP LID (Hinges at the Bottom Edge) ── */}
        <motion.div
          style={{
            width: '100%',
            height: '100%',
            position: 'absolute',
            top: 0,
            left: 0,
            transformStyle: 'preserve-3d',
            transformOrigin: 'bottom center', // Shared physical hinge seam with keyboard base
            zIndex: 10,
          }}
          initial={{ rotateX: -89 }} // Starts closed forward onto base
          animate={{ rotateX: isOpened ? 0 : -89 }} // Smoothly opens upward
          transition={{
            duration: 3.0,
            ease: [0.37, 0, 0.63, 1],
            delay: 0.6,
          }}
        >
          {/* Back Face: Aluminum Lid with Polished Apple Logo (Visible when closed and from behind) */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transform: 'rotateY(180deg) translateZ(3px)',
              backgroundColor: '#52545a',
              borderRadius: '16px',
              overflow: 'hidden',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.6)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transformStyle: 'flat',
              zIndex: 1,
            }}
          >
            <MacbookLidExterior />
          </div>

          {/* Front Face: Open Display with Homepage Preview (Strictly hidden when closed) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isOpened ? 1 : 0 }}
            transition={{ duration: 0.8, delay: isOpened ? 0.6 : 0 }}
            style={{
              position: 'absolute',
              inset: 0,
              transform: 'translateZ(3px)',
              borderRadius: '16px',
              overflow: 'hidden',
              backgroundColor: '#050608',
              pointerEvents: isOpened ? 'auto' : 'none',
              visibility: isOpened ? 'visible' : 'hidden',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transformStyle: 'flat',
              zIndex: 2,
            }}
          >
            <MacbookDisplayWallpaper isDiving={isDiving} />
          </motion.div>
        </motion.div>

        {/* ── LAPTOP BASE (Keyboard Chassis & Underside) ── */}
        <motion.div
          animate={{
            opacity: isDiving ? 0 : 1,
          }}
          transition={{
            duration: 0.8,
            delay: isDiving ? 0.2 : 0,
            ease: 'easeOut',
          }}
          style={{
            width: '100%',
            height: '100%',
            position: 'absolute',
            top: '100%', // Starts right at the bottom edge of the lid (hinge line)
            left: 0,
            transformOrigin: 'top center', // Pivots from the shared hinge line
            transform: 'rotateX(90deg)', // Lays perfectly flat facing upward
            transformStyle: 'preserve-3d',
            borderRadius: '0 0 16px 16px',
            backgroundColor: '#2b2d31', // Solid opaque chassis base prevents any see-through
            boxShadow: '0 30px 60px rgba(0, 0, 0, 0.9)',
          }}
        >
          {/* ── UNDERSIDE OF LAPTOP (Solid aluminum, visible from bottom / backside) ── */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '0 0 16px 16px',
              backgroundColor: '#323439',
              background: 'linear-gradient(to bottom, #242528 0%, #3a3c42 50%, #242528 100%)',
              transform: 'rotateX(180deg) translateZ(3px)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transformStyle: 'flat',
              boxShadow: 'inset 0 2px 4px rgba(255, 255, 255, 0.15)',
              overflow: 'hidden',
              zIndex: 1,
            }}
          >
            {/* 4 Rubber Feet in the corners */}
            <div style={{ position: 'absolute', top: '16px', left: '16px', width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#18191c', boxShadow: '0 1px 3px rgba(0,0,0,0.8)' }} />
            <div style={{ position: 'absolute', top: '16px', right: '16px', width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#18191c', boxShadow: '0 1px 3px rgba(0,0,0,0.8)' }} />
            <div style={{ position: 'absolute', bottom: '16px', left: '16px', width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#18191c', boxShadow: '0 1px 3px rgba(0,0,0,0.8)' }} />
            <div style={{ position: 'absolute', bottom: '16px', right: '16px', width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#18191c', boxShadow: '0 1px 3px rgba(0,0,0,0.8)' }} />

            {/* Subtle center engraving */}
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '0.65rem', letterSpacing: '0.25em', color: 'rgba(255,255,255,0.18)', fontWeight: 700, textTransform: 'uppercase' }}>
              MacBook Pro
            </div>
          </div>

          {/* ── TOP SIDE OF BASE (Keyboard Well & Trackpad - Strictly invisible from backside) ── */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isOpened ? 1 : 0 }}
            transition={{ duration: 0.8, delay: isOpened ? 0.6 : 0 }}
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '0 0 16px 16px',
              backgroundColor: '#3e4045',
              background: 'linear-gradient(to bottom, #52545a 0%, #3e4045 55%, #2c2d31 100%)',
              transform: 'translateZ(3px)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transformStyle: 'flat', // CRITICAL: Flattens keys & trackpad into 2D plane so they cannot pierce 3D
              pointerEvents: isOpened ? 'auto' : 'none',
              visibility: isOpened ? 'visible' : 'hidden', // CRITICAL: Completely hidden when laptop is closed
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '14px 20px',
              boxShadow: 'inset 0 1.5px 2px rgba(255, 255, 255, 0.4)',
              overflow: 'hidden',
              zIndex: 2,
            }}
          >
            {/* Hinge black bar */}
            <div
              style={{
                width: '42%',
                height: '6px',
                backgroundColor: '#111215',
                borderRadius: '0 0 3px 3px',
                marginBottom: '8px',
              }}
            />

            {/* Keyboard Well */}
            <div
              style={{
                width: '92%',
                height: '56%',
                backgroundColor: '#0c0d10',
                borderRadius: '7px',
                padding: '6px',
                boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.85)',
                display: 'flex',
                flexDirection: 'column',
                gap: '3px',
              }}
            >
              {/* Key Rows */}
              {[1, 2, 3, 4, 5, 6].map((row) => (
                <div key={row} style={{ display: 'flex', gap: '3px', flex: 1 }}>
                  {Array.from({ length: row === 6 ? 7 : 14 }).map((_, col) => (
                    <div
                      key={col}
                      style={{
                        flex: row === 6 && col === 3 ? 4 : 1,
                        backgroundColor: '#1c1e22',
                        borderRadius: '2px',
                        boxShadow: '0 1px 1px rgba(0, 0, 0, 0.7)',
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>

            {/* Trackpad */}
            <div
              style={{
                width: '36%',
                height: '28%',
                marginTop: '10px',
                background: 'linear-gradient(to bottom, #44464c, #313338)',
                borderRadius: '6px',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.35)',
              }}
            />
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
