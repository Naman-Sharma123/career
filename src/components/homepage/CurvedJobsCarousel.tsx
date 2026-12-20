'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Briefcase,
  Bookmark,
  Sparkles,
} from 'lucide-react';
import type { JobListing } from '@/data/listingsData';
import type { Opportunity } from '@/lib/types';

interface CardTheme {
  bg: string;
  accent: string;
  badgeBg: string;
  badgeText: string;
  text: string;
  muted: string;
}

const CARD_THEMES: CardTheme[] = [
  {
    bg: 'linear-gradient(160deg, #162419 0%, #0D140F 100%)',
    accent: '#C5FF65',
    badgeBg: 'rgba(197,255,101,0.18)',
    badgeText: '#D7FF94',
    text: '#F7FAF5',
    muted: '#B5C2B3',
  },
  {
    bg: 'linear-gradient(160deg, #1F2633 0%, #11151C 100%)',
    accent: '#93C5FD',
    badgeBg: 'rgba(147,197,253,0.18)',
    badgeText: '#BFDBFE',
    text: '#F8FAFC',
    muted: '#B6C2D2',
  },
  {
    bg: 'linear-gradient(160deg, #2C2119 0%, #17110C 100%)',
    accent: '#FDBA74',
    badgeBg: 'rgba(253,186,116,0.18)',
    badgeText: '#FED7AA',
    text: '#FFFBF5',
    muted: '#D4BFA9',
  },
  {
    bg: 'linear-gradient(160deg, #241C2E 0%, #130E18 100%)',
    accent: '#D8B4FE',
    badgeBg: 'rgba(216,180,254,0.18)',
    badgeText: '#E9D5FF',
    text: '#FCF9FF',
    muted: '#C8B8D9',
  },
  {
    bg: 'linear-gradient(160deg, #152626 0%, #0C1616 100%)',
    accent: '#5EEAD4',
    badgeBg: 'rgba(94,234,212,0.18)',
    badgeText: '#99F6E4',
    text: '#F4FFFD',
    muted: '#AED0CB',
  },
  {
    bg: 'linear-gradient(160deg, #2A2517 0%, #16130B 100%)',
    accent: '#E2FC55',
    badgeBg: 'rgba(226,252,85,0.2)',
    badgeText: '#ECFD8A',
    text: '#FEFFF5',
    muted: '#CBC6AC',
  },
];

interface CarouselJob {
  id: string;
  title: string;
  company: string;
  initials: string;
  location: string;
  workMode: string;
  salary: string;
  category: string;
  skills: string[];
  postedDate: string;
  isLive: boolean;
  rawOpp?: Opportunity;
}

export default function CurvedJobsCarousel({
  liveJobs,
  fallbackOpps,
  totalJobs,
  isLoading,
  isJobSaved,
  onToggleSave,
  onFallbackSelect,
}: {
  liveJobs: JobListing[];
  fallbackOpps: readonly Opportunity[];
  totalJobs: number | null;
  isLoading: boolean;
  isJobSaved: (id: string) => boolean;
  onToggleSave: (e: React.MouseEvent, id: string) => void;
  onFallbackSelect: (opp: Opportunity) => void;
}) {
  const router = useRouter();
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const isPausedRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const dragMovedRef = useRef(0);
  const lastPointerXRef = useRef(0);
  const lastPointerTimeRef = useRef(0);
  const [hovered, setHovered] = useState(false);

  const baseItems: CarouselJob[] = useMemo(() => {
    if (liveJobs.length > 0) {
      return liveJobs.slice(0, 12).map((j) => ({
        id: j.id,
        title: j.title,
        company: j.company,
        initials: j.companyInitials || j.company.slice(0, 2).toUpperCase(),
        location: j.location,
        workMode: j.workMode,
        salary: j.salary,
        category: j.category,
        skills: (j.skills || []).slice(0, 3),
        postedDate: j.postedDate,
        isLive: true,
      }));
    }
    return fallbackOpps.slice(0, 10).map((o) => ({
      id: o.id,
      title: o.title,
      company: o.org,
      initials: o.initials,
      location: o.city,
      workMode: o.mode,
      salary: o.payUnit === 'prize' ? `₹${(o.pay / 100000).toFixed(1)}L Prize` : `₹${o.pay.toLocaleString('en-IN')}/mo`,
      category: o.kind,
      skills: [...o.skills].slice(0, 3),
      postedDate: o.posted,
      isLive: false,
      rawOpp: o,
    }));
  }, [liveJobs, fallbackOpps]);

  // Duplicate twice so wrapping across the infinite cylinder is seamless
  const items = useMemo(() => {
    if (baseItems.length === 0) return [];
    const minCount = 10;
    let pool = [...baseItems];
    while (pool.length < minCount) pool = [...pool, ...baseItems];
    return [...pool];
  }, [baseItems]);

  const CARD_WIDTH = 248;
  const GAP = 24;
  const STEP = CARD_WIDTH + GAP;
  const totalWidth = items.length * STEP;

  // 60fps concave 3D arc autoscroll loop
  useEffect(() => {
    if (items.length === 0) return;
    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!isDraggingRef.current) {
        if (Math.abs(velocityRef.current) > 4) {
          offsetRef.current += velocityRef.current * dt;
          velocityRef.current *= Math.pow(0.08, dt);
        } else {
          velocityRef.current = 0;
          if (!isPausedRef.current) {
            // Smooth ambient autoscroll speed (px/sec)
            offsetRef.current += 42 * dt;
          }
        }
      }

      // Wrap offset modulo totalWidth
      if (totalWidth > 0) {
        offsetRef.current = ((offsetRef.current % totalWidth) + totalWidth) % totalWidth;
      }

      const stageWidth = stageRef.current?.clientWidth || 1200;
      const halfSpan = Math.max(stageWidth * 0.56, 460);

      for (let i = 0; i < items.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        let relX = i * STEP - offsetRef.current;
        // Shortest wrapped distance around center
        if (relX > totalWidth / 2) relX -= totalWidth;
        if (relX < -totalWidth / 2) relX += totalWidth;

        // Normalized position: -1 (left edge) .. 0 (center) .. +1 (right edge)
        const norm = Math.max(-1.45, Math.min(1.45, relX / halfSpan));
        const absNorm = Math.abs(norm);

        // Concave cinema-wall curve matching reference screenshot:
        // Outer cards rotate inward & rise slightly taller; center sits straight and slightly recessed
        const rotateY = -norm * 26;
        const scale = 0.88 + Math.min(absNorm, 1.2) * 0.16;
        const translateZ = Math.pow(Math.min(absNorm, 1.25), 1.65) * 125;
        const opacity = absNorm > 1.32 ? 0 : absNorm > 1.08 ? 1 - (absNorm - 1.08) / 0.24 : 1;

        el.style.transform = `translate3d(${relX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;
        el.style.opacity = String(opacity);
        el.style.zIndex = String(Math.round(absNorm * 20) + 10);
        el.style.pointerEvents = absNorm > 1.25 ? 'none' : 'auto';
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [items.length, STEP, totalWidth]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow clicking bookmark button directly without starting drag
    if ((e.target as HTMLElement).closest('button[data-card-action="save"]')) return;
    isDraggingRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = offsetRef.current;
    dragMovedRef.current = 0;
    lastPointerXRef.current = e.clientX;
    lastPointerTimeRef.current = performance.now();
    velocityRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    dragMovedRef.current = Math.max(dragMovedRef.current, Math.abs(dx));
    offsetRef.current = dragStartOffsetRef.current - dx;

    const now = performance.now();
    const dt = Math.max((now - lastPointerTimeRef.current) / 1000, 0.008);
    const instV = -(e.clientX - lastPointerXRef.current) / dt;
    velocityRef.current = velocityRef.current * 0.65 + instV * 0.35;
    lastPointerXRef.current = e.clientX;
    lastPointerTimeRef.current = now;
  };

  const handlePointerUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      e.preventDefault();
      offsetRef.current += e.deltaX * 1.1;
      velocityRef.current = e.deltaX * 1.5;
    }
  };

  const nudge = (direction: -1 | 1) => {
    velocityRef.current = direction * 680;
  };

  const handleCardClick = (item: CarouselJob) => {
    // Ignore click if user dragged the carousel
    if (dragMovedRef.current > 8) return;
    if (item.isLive) {
      router.push(`/jobs/${encodeURIComponent(item.id)}`);
    } else if (item.rawOpp) {
      onFallbackSelect(item.rawOpp);
    }
  };

  return (
    <section
      style={{
        width: '100%',
        backgroundColor: '#FAF8F3',
        borderBottom: '1px solid #E5E7E1',
        padding: '64px 0 60px',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Centered Editorial Heading + Hand-drawn Doodle Accent (Reference Screenshot) */}
      <div
        style={{
          maxWidth: '760px',
          margin: '0 auto',
          padding: '0 24px',
          textAlign: 'center',
          position: 'relative',
        }}
      >
        <h2
          style={{
            fontSize: 'clamp(2rem, 4.4vw, 3.25rem)',
            fontWeight: 700,
            letterSpacing: '-0.035em',
            lineHeight: 1.08,
            color: '#151714',
          }}
        >
          Latest{' '}
          <em className="sig-editorial" style={{ fontWeight: 500, fontStyle: 'italic' }}>
            Opportunities
          </em>
        </h2>

        <p
          style={{
            fontSize: '0.96rem',
            color: '#555E57',
            lineHeight: 1.6,
            maxWidth: '500px',
            margin: '12px auto 0',
          }}
        >
          Hand-picked live roles streaming straight from our database. Drag to slide, hover to pause, or tap any card to inspect and apply.
        </p>

        {/* Subtle right-side hand-drawn doodle note */}
        <div
          className="sig-hide-mobile"
          aria-hidden="true"
          style={{
            position: 'absolute',
            right: '-110px',
            top: '28px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            color: '#3F443D',
            pointerEvents: 'none',
          }}
        >
          <span
            className="sig-editorial"
            style={{
              fontSize: '0.92rem',
              fontStyle: 'italic',
              transform: 'rotate(-8deg)',
              whiteSpace: 'nowrap',
            }}
          >
            Updated live!
          </span>
          <svg width="56" height="44" viewBox="0 0 56 44" fill="none">
            <path
              d="M6 6 C 28 8, 42 20, 40 38"
              stroke="#3F443D"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M34 33 L 40 39 L 47 33"
              stroke="#3F443D"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* 3D Concave Panoramic Autoscroll Stage */}
      <div
        onMouseEnter={() => {
          isPausedRef.current = true;
          setHovered(true);
        }}
        onMouseLeave={() => {
          isPausedRef.current = false;
          isDraggingRef.current = false;
          setHovered(false);
        }}
        onWheel={handleWheel}
        style={{
          position: 'relative',
          width: '100%',
          marginTop: '34px',
          marginBottom: '34px',
        }}
      >
        {/* Left / Right Slide Controls */}
        <button
          type="button"
          onClick={() => nudge(-1)}
          aria-label="Slide left"
          className="sig-hide-mobile"
          style={{
            position: 'absolute',
            left: '22px',
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 60,
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            border: '1px solid rgba(21,23,20,0.12)',
            background: 'rgba(255,255,255,0.9)',
            backdropFilter: 'blur(8px)',
            color: '#151714',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
            opacity: hovered ? 1 : 0.72,
            transition: 'opacity 0.18s ease, transform 0.15s ease',
          }}
        >
          <ChevronLeft size={20} />
        </button>

        <button
          type="button"
          onClick={() => nudge(1)}
          aria-label="Slide right"
          className="sig-hide-mobile"
          style={{
            position: 'absolute',
            right: '22px',
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 60,
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            border: '1px solid rgba(21,23,20,0.12)',
            background: 'rgba(255,255,255,0.9)',
            backdropFilter: 'blur(8px)',
            color: '#151714',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
            opacity: hovered ? 1 : 0.72,
            transition: 'opacity 0.18s ease, transform 0.15s ease',
          }}
        >
          <ChevronRight size={20} />
        </button>

        {/* Perspective Track */}
        {isLoading && liveJobs.length === 0 ? (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '22px',
              padding: '32px 24px',
              overflow: 'hidden',
            }}
          >
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="sig-skeleton"
                style={{
                  width: `${CARD_WIDTH}px`,
                  height: '332px',
                  borderRadius: '22px',
                  flexShrink: 0,
                }}
              />
            ))}
          </div>
        ) : (
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={handlePointerUp}
            style={{
              position: 'relative',
              width: '100%',
              height: '400px',
              perspective: '1150px',
              perspectiveOrigin: '50% 50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'grab',
              userSelect: 'none',
              touchAction: 'pan-y',
            }}
          >
            {items.map((item, idx) => {
              const theme = CARD_THEMES[idx % CARD_THEMES.length];
              const saved = item.isLive && isJobSaved(item.id);

              return (
                <div
                  key={`${item.id}-${idx}`}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  onClick={() => handleCardClick(item)}
                  role="link"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleCardClick(item);
                    }
                  }}
                  style={{
                    position: 'absolute',
                    width: `${CARD_WIDTH}px`,
                    height: '336px',
                    borderRadius: '22px',
                    background: theme.bg,
                    color: theme.text,
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    border: '1px solid rgba(255,255,255,0.1)',
                    boxShadow: '0 22px 46px rgba(10, 14, 10, 0.28)',
                    willChange: 'transform, opacity',
                    transformStyle: 'preserve-3d',
                    cursor: 'pointer',
                    overflow: 'hidden',
                  }}
                >
                  {/* Ambient radial glow inside card */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: '-50px',
                      right: '-40px',
                      width: '160px',
                      height: '160px',
                      borderRadius: '50%',
                      background: theme.accent,
                      opacity: 0.14,
                      filter: 'blur(38px)',
                      pointerEvents: 'none',
                    }}
                  />

                  {/* Top: Company avatar + Badge + Bookmark */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '14px',
                        background: theme.accent,
                        color: '#111411',
                        fontWeight: 800,
                        fontSize: '0.96rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 6px 18px rgba(0,0,0,0.22)',
                      }}
                    >
                      {item.initials}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span
                        className="sig-mono"
                        style={{
                          padding: '4px 8px',
                          borderRadius: '999px',
                          background: theme.badgeBg,
                          color: theme.badgeText,
                          fontSize: '0.68rem',
                          fontWeight: 700,
                        }}
                      >
                        {item.workMode}
                      </span>
                      {item.isLive && (
                        <button
                          type="button"
                          data-card-action="save"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleSave(e, item.id);
                          }}
                          aria-label={saved ? 'Remove bookmark' : 'Save job'}
                          style={{
                            width: '30px',
                            height: '30px',
                            borderRadius: '50%',
                            border: '1px solid rgba(255,255,255,0.18)',
                            background: saved ? theme.accent : 'rgba(255,255,255,0.08)',
                            color: saved ? '#111411' : theme.text,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          <Bookmark size={13} fill={saved ? '#111411' : 'none'} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Middle: Company, Title, Location, Skills */}
                  <div style={{ position: 'relative', zIndex: 1, marginTop: 'auto', marginBottom: 'auto', paddingTop: '14px' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontSize: '0.78rem',
                        color: theme.muted,
                        fontWeight: 600,
                      }}
                    >
                      <Briefcase size={12} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.company}
                      </span>
                    </div>

                    <h3
                      style={{
                        fontSize: '1.18rem',
                        fontWeight: 700,
                        lineHeight: 1.24,
                        letterSpacing: '-0.02em',
                        color: theme.text,
                        marginTop: '6px',
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {item.title}
                    </h3>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '0.75rem',
                        color: theme.muted,
                        marginTop: '8px',
                      }}
                    >
                      <MapPin size={12} style={{ flexShrink: 0 }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.location}
                      </span>
                    </div>

                    {item.skills.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '10px' }}>
                        {item.skills.map((s) => (
                          <span
                            key={s}
                            style={{
                              padding: '3px 7px',
                              borderRadius: '999px',
                              background: 'rgba(255,255,255,0.08)',
                              color: theme.text,
                              fontSize: '0.67rem',
                              fontWeight: 600,
                            }}
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Bottom: Salary + View Inner Page CTA */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: '12px',
                      borderTop: '1px solid rgba(255,255,255,0.12)',
                      position: 'relative',
                      zIndex: 1,
                      gap: '8px',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        color: theme.accent,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {item.salary}
                    </span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        color: theme.text,
                        flexShrink: 0,
                      }}
                    >
                      View <ArrowUpRight size={13} />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Centered Bottom CTA Pill with "It's free" Hand-Drawn Doodle (Reference Screenshot) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '14px',
          padding: '0 24px',
          position: 'relative',
        }}
      >
        <div
          className="sig-hide-mobile"
          aria-hidden="true"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            color: '#3F443D',
            marginRight: '-4px',
            marginTop: '12px',
          }}
        >
          <span
            className="sig-editorial"
            style={{
              fontSize: '0.95rem',
              fontStyle: 'italic',
              transform: 'rotate(-14deg)',
              whiteSpace: 'nowrap',
            }}
          >
            It&apos;s free
          </span>
          <svg width="34" height="22" viewBox="0 0 34 22" fill="none">
            <path
              d="M2 16 C 12 20, 22 14, 30 6"
              stroke="#3F443D"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M23 5 L 31 6 L 29 13"
              stroke="#3F443D"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <button
          type="button"
          onClick={() => router.push('/jobs')}
          style={{
            padding: '13px 28px',
            borderRadius: '999px',
            border: '2px dashed rgba(21,23,20,0.2)',
            background: '#E2FC55',
            color: '#151714',
            fontSize: '0.92rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 10px 26px rgba(180, 215, 40, 0.35)',
            transition: 'transform 0.14s ease, background-color 0.15s ease',
          }}
        >
          <Sparkles size={15} />
          Explore All {totalJobs ? totalJobs.toLocaleString() : ''} Roles
        </button>

        <button
          type="button"
          onClick={() => router.push('/discover')}
          className="sig-btn-secondary"
          style={{
            padding: '12px 20px',
            borderRadius: '999px',
            fontSize: '0.86rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          Try Swipe <ArrowUpRight size={14} />
        </button>
      </div>
    </section>
  );
}
