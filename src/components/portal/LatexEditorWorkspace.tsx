'use client';

import React, { useMemo, useState, useRef } from 'react';
import {
  Play,
  Download,
  Copy,
  Printer,
  Check,
  AlertTriangle,
  XCircle,
  Save,
  RotateCcw,
} from 'lucide-react';
import { compileLatexToPreview } from '@/lib/latex-renderer';
import { LATEX_SNIPPETS } from '@/lib/resume-templates';

export default function LatexEditorWorkspace({
  code,
  onChange,
  onSave,
  onResetFromProfile,
  saving,
  savedLabel,
  title,
  onTitleChange,
}: {
  code: string;
  onChange: (next: string) => void;
  onSave: (plainText: string) => void;
  onResetFromProfile: () => void;
  saving?: boolean;
  savedLabel?: string;
  title: string;
  onTitleChange: (t: string) => void;
}) {
  const [compiledSource, setCompiledSource] = useState(code);
  const [autoCompile, setAutoCompile] = useState(true);
  const [copied, setCopied] = useState(false);
  const [showConsole, setShowConsole] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeSource = autoCompile ? code : compiledSource;
  const compiled = useMemo(() => compileLatexToPreview(activeSource), [activeSource]);
  const lineCount = Math.max(1, code.split('\n').length);

  const handleCompile = () => {
    setCompiledSource(code);
    if (compiled.errors.length > 0 || compiled.warnings.length > 0) {
      setShowConsole(true);
    }
  };

  const handleInsertSnippet = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      onChange(code + snippet);
      return;
    }
    const start = el.selectionStart ?? code.length;
    const end = el.selectionEnd ?? code.length;
    const next = code.slice(0, start) + snippet + code.slice(end);
    onChange(next);
    setTimeout(() => {
      el.focus();
      el.selectionStart = el.selectionEnd = start + snippet.length;
    }, 0);
  };

  const handleDownloadTex = () => {
    const blob = new Blob([code], { type: 'application/x-tex;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(title || 'resume').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.tex`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Overleaf-style Toolbar */}
      <div
        className="pt-card pt-no-print"
        style={{
          padding: '10px 14px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', flex: '1 1 240px' }}>
          <input
            className="pt-input"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Resume file name"
            style={{ maxWidth: '240px', padding: '7px 12px', fontSize: '0.84rem', fontWeight: 600 }}
          />
          <button
            type="button"
            onClick={handleCompile}
            className="pt-btn-lime"
            style={{ padding: '7px 14px', fontSize: '0.8rem' }}
          >
            <Play size={13} fill="#151714" /> Recompile
          </button>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem', color: '#525750', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={autoCompile}
              onChange={(e) => setAutoCompile(e.target.checked)}
            />
            Auto-compile
          </label>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <button type="button" className="pt-pill-tab" onClick={onResetFromProfile} style={{ padding: '6px 11px', fontSize: '0.76rem' }}>
            <RotateCcw size={13} /> Sync Profile
          </button>
          <button type="button" className="pt-pill-tab" onClick={handleCopy} style={{ padding: '6px 11px', fontSize: '0.76rem' }}>
            {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? 'Copied' : 'Copy'}
          </button>
          <button type="button" className="pt-pill-tab" onClick={handleDownloadTex} style={{ padding: '6px 11px', fontSize: '0.76rem' }}>
            <Download size={13} /> .tex
          </button>
          <button type="button" className="pt-pill-tab" onClick={() => window.print()} style={{ padding: '6px 11px', fontSize: '0.76rem' }}>
            <Printer size={13} /> PDF
          </button>
          <button
            type="button"
            onClick={() => onSave(compiled.plainText)}
            disabled={saving}
            className="pt-btn-dark"
            style={{ padding: '7px 14px', fontSize: '0.78rem' }}
          >
            <Save size={13} /> {saving ? 'Saving...' : savedLabel || 'Save to Vault'}
          </button>
        </div>
      </div>

      {/* Snippet Insert Strip */}
      <div className="pt-no-print" style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
        <span className="sig-mono" style={{ fontSize: '0.72rem', color: '#7F847C', fontWeight: 700, marginRight: '4px' }}>
          SNIPPETS:
        </span>
        {LATEX_SNIPPETS.map((sn) => (
          <button
            key={sn.label}
            type="button"
            onClick={() => handleInsertSnippet(sn.code)}
            style={{
              padding: '5px 10px',
              borderRadius: '999px',
              border: '1px solid #DCDAD2',
              background: '#FFFFFF',
              fontSize: '0.76rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {sn.label}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setShowConsole((v) => !v)}
          style={{
            marginLeft: 'auto',
            padding: '5px 10px',
            borderRadius: '999px',
            border: '1px solid #DCDAD2',
            background: compiled.errors.length > 0 ? '#FEE2E2' : '#EEFCD0',
            color: compiled.errors.length > 0 ? '#991B1B' : '#365314',
            fontSize: '0.73rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          {compiled.errors.length > 0 ? <XCircle size={12} /> : compiled.warnings.length > 0 ? <AlertTriangle size={12} /> : <Check size={12} />}
          {compiled.errors.length} err · {compiled.warnings.length} warn · {compiled.compileTimeMs}ms
        </button>
      </div>

      {showConsole && (
        <div
          className="pt-no-print"
          style={{
            background: '#141714',
            color: '#E5E7EB',
            borderRadius: '14px',
            padding: '12px 16px',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.76rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
          }}
        >
          {compiled.errors.length === 0 && compiled.warnings.length === 0 ? (
            <div style={{ color: '#9BE15D' }}>✓ Compiled cleanly in {compiled.compileTimeMs}ms.</div>
          ) : (
            <>
              {compiled.errors.map((e, idx) => (
                <div key={`e${idx}`} style={{ color: '#FCA5A5' }}>ERROR: {e}</div>
              ))}
              {compiled.warnings.map((w, idx) => (
                <div key={`w${idx}`} style={{ color: '#FDE68A' }}>WARN: {w}</div>
              ))}
            </>
          )}
        </div>
      )}

      {/* Split Pane: Code Editor (left) + Live A4 PDF Preview (right) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '14px',
          alignItems: 'stretch',
        }}
      >
        {/* Left: Dark LaTeX Code Pane */}
        <div
          className="pt-no-print"
          style={{
            borderRadius: '20px',
            overflow: 'hidden',
            background: '#111412',
            border: '1px solid #262C27',
            display: 'flex',
            flexDirection: 'column',
            minHeight: '680px',
            maxHeight: '780px',
          }}
        >
          <div
            style={{
              padding: '9px 14px',
              background: '#191E1A',
              borderBottom: '1px solid #262C27',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '0.76rem',
              color: '#B8C1B6',
              fontFamily: 'var(--font-mono)',
            }}
          >
            <span>main.tex</span>
            <span>{lineCount} lines · Overleaf compatible</span>
          </div>
          <div style={{ display: 'flex', flex: 1, overflow: 'auto', position: 'relative' }}>
            <pre
              aria-hidden="true"
              style={{
                margin: 0,
                padding: '14px 10px 14px 12px',
                textAlign: 'right',
                userSelect: 'none',
                color: '#5A635A',
                background: '#0E110F',
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                lineHeight: 1.65,
                minWidth: '40px',
                borderRight: '1px solid #222723',
              }}
            >
              {Array.from({ length: lineCount }, (_, i) => i + 1).join('\n')}
            </pre>
            <textarea
              ref={textareaRef}
              value={code}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault();
                  handleCompile();
                }
                if (e.key === 'Tab') {
                  e.preventDefault();
                  handleInsertSnippet('  ');
                }
              }}
              spellCheck={false}
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                resize: 'none',
                color: '#E6ECE3',
                padding: '14px',
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                lineHeight: 1.65,
                whiteSpace: 'pre',
                overflowWrap: 'normal',
                minWidth: '300px',
              }}
            />
          </div>
        </div>

        {/* Right: Compiled Live PDF Preview */}
        <div
          style={{
            borderRadius: '20px',
            background: '#DFDDD5',
            padding: '18px',
            overflow: 'auto',
            maxHeight: '780px',
            border: '1px solid #D3D0C6',
          }}
        >
          <div
            className="tex-paper pt-print-area"
            dangerouslySetInnerHTML={{ __html: compiled.html }}
          />
        </div>
      </div>
    </div>
  );
}
