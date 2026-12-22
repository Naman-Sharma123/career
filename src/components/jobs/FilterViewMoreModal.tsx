'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';

export interface FacetOption {
  value: string;
  label: string;
  count: number;
}

export default function FilterViewMoreModal({
  isOpen,
  title,
  options,
  selected,
  singleSelect = false,
  onApply,
  onClose,
}: {
  isOpen: boolean;
  title: string;
  options: FacetOption[];
  selected: string[];
  singleSelect?: boolean;
  onApply: (next: string[]) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState<string[]>(selected);

  useEffect(() => {
    if (isOpen) {
      setDraft(selected);
      setQuery('');
    }
  }, [isOpen, selected]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

  if (!isOpen) return null;

  const toggle = (val: string) => {
    if (singleSelect) {
      setDraft((prev) => (prev.includes(val) ? [] : [val]));
      return;
    }
    setDraft((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1700,
        backgroundColor: 'rgba(15, 18, 15, 0.5)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '18px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '880px',
          maxHeight: '86vh',
          backgroundColor: '#FFFFFF',
          borderRadius: '20px',
          boxShadow: '0 24px 64px rgba(15, 18, 15, 0.25)',
          border: '1px solid #E2DDD2',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#151714', margin: 0 }}>
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              border: '1px solid #E2DDD2',
              backgroundColor: '#FAF8F4',
              color: '#525750',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={17} />
          </button>
        </div>

        {/* Search Input (matching Naukri modal) */}
        <div style={{ padding: '0 24px 16px' }}>
          <div
            style={{
              maxWidth: '300px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '9px 14px',
              borderRadius: '999px',
              border: '1.5px solid #151714',
              backgroundColor: '#FFFFFF',
            }}
          >
            <Search size={15} color="#525750" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${title}`}
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                fontSize: '0.88rem',
                color: '#151714',
                width: '100%',
              }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', display: 'inline-flex', color: '#7F847C' }}
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Multi-column Checkbox Grid */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'auto',
            padding: '4px 24px 20px',
            borderTop: '1px solid #F0EDE6',
            borderBottom: '1px solid #F0EDE6',
          }}
        >
          {filtered.length === 0 ? (
            <div style={{ padding: '32px 0', textAlign: 'center', color: '#7F847C', fontSize: '0.9rem' }}>
              No options matching &ldquo;{query}&rdquo;
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(235px, 1fr))',
                gap: '12px 22px',
                paddingTop: '14px',
              }}
            >
              {filtered.map((opt) => {
                const checked = draft.includes(opt.value);
                return (
                  <label
                    key={opt.value}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontSize: '0.88rem',
                      color: checked ? '#151714' : '#3A403A',
                      fontWeight: checked ? 600 : 400,
                      cursor: 'pointer',
                      minWidth: 0,
                    }}
                    title={`${opt.label} (${opt.count})`}
                  >
                    <input
                      type={singleSelect ? 'radio' : 'checkbox'}
                      checked={checked}
                      onChange={() => toggle(opt.value)}
                      style={{
                        accentColor: '#151714',
                        width: '16px',
                        height: '16px',
                        flexShrink: 0,
                        cursor: 'pointer',
                      }}
                    />
                    <span
                      style={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {opt.label}
                    </span>
                    <span
                      className="sig-mono"
                      style={{
                        fontSize: '0.78rem',
                        color: '#7F847C',
                        flexShrink: 0,
                      }}
                    >
                      ({opt.count})
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer: Clear + Apply */}
        <div
          style={{
            padding: '14px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            backgroundColor: '#FAF8F4',
          }}
        >
          <span style={{ fontSize: '0.82rem', color: '#61665F' }}>
            {draft.length > 0 ? `${draft.length} selected` : 'No selection'}
          </span>
          <div style={{ display: 'flex', gap: '10px' }}>
            {draft.length > 0 && (
              <button
                type="button"
                onClick={() => setDraft([])}
                style={{
                  padding: '9px 16px',
                  borderRadius: '999px',
                  border: '1px solid #D5D0C3',
                  backgroundColor: '#FFFFFF',
                  color: '#151714',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onApply(draft);
                onClose();
              }}
              style={{
                padding: '9px 26px',
                borderRadius: '999px',
                border: 'none',
                backgroundColor: '#151714',
                color: '#E2FC55',
                fontSize: '0.86rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
