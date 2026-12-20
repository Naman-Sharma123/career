export interface CompiledLatexResult {
  html: string;
  plainText: string;
  warnings: string[];
  errors: string[];
  compileTimeMs: number;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Extracts a brace-balanced argument starting at `index` where str[index] === '{'
 */
function readBraceGroup(str: string, start: number): { content: string; end: number } | null {
  let i = start;
  while (i < str.length && /\s/.test(str[i])) i++;
  if (str[i] !== '{') return null;

  let depth = 0;
  let content = '';
  for (let pos = i; pos < str.length; pos++) {
    const ch = str[pos];
    if (ch === '\\' && pos + 1 < str.length) {
      content += ch + str[pos + 1];
      pos++;
      continue;
    }
    if (ch === '{') {
      depth++;
      if (depth > 1) content += ch;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        return { content, end: pos + 1 };
      }
      content += ch;
    } else {
      content += ch;
    }
  }
  return null;
}

/**
 * Converts inline LaTeX commands to safe HTML
 */
function formatInlineLatex(input: string): string {
  let s = input;

  // Replace escaped special chars with temporary tokens
  s = s
    .replace(/\\%/g, '&#37;')
    .replace(/\\&/g, '&#38;')
    .replace(/\\\$/g, '&#36;')
    .replace(/\\#/g, '&#35;')
    .replace(/\\_/g, '&#95;')
    .replace(/\\textbackslash\s*/g, '&#92;')
    .replace(/\$\|\$/g, '<span class="tex-sep">|</span>')
    .replace(/\\cdot/g, '&middot;')
    .replace(/--/g, '&ndash;')
    .replace(/``/g, '&ldquo;')
    .replace(/''/g, '&rdquo;')
    .replace(/~/g, ' ');

  // Escape raw angle brackets before injecting safe tags
  s = s.replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // \href{url}{text}
  let guard = 0;
  while (s.includes('\\href') && guard < 80) {
    guard++;
    const idx = s.indexOf('\\href');
    const urlArg = readBraceGroup(s, idx + 5);
    if (!urlArg) break;
    const textArg = readBraceGroup(s, urlArg.end);
    if (!textArg) break;
    const rawUrl = urlArg.content.trim();
    const safeUrl = /^(https?:|mailto:)/i.test(rawUrl) ? escapeHtml(rawUrl) : '#';
    const html = `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="tex-link">${formatInlineLatex(textArg.content)}</a>`;
    s = s.slice(0, idx) + html + s.slice(textArg.end);
  }

  // Inline styling commands
  const styleCmds: { cmd: string; open: string; close: string }[] = [
    { cmd: '\\textbf', open: '<strong>', close: '</strong>' },
    { cmd: '\\textit', open: '<em>', close: '</em>' },
    { cmd: '\\emph', open: '<em>', close: '</em>' },
    { cmd: '\\underline', open: '<u>', close: '</u>' },
    { cmd: '\\scshape', open: '<span class="tex-sc">', close: '</span>' },
    { cmd: '\\small', open: '<span class="tex-small">', close: '</span>' },
    { cmd: '\\large', open: '<span class="tex-large">', close: '</span>' },
    { cmd: '\\Large', open: '<span class="tex-Large">', close: '</span>' },
    { cmd: '\\LARGE', open: '<span class="tex-Huge">', close: '</span>' },
    { cmd: '\\Huge', open: '<span class="tex-Huge">', close: '</span>' },
  ];

  for (const { cmd, open, close } of styleCmds) {
    let innerGuard = 0;
    while (s.includes(cmd) && innerGuard < 120) {
      innerGuard++;
      const idx = s.indexOf(cmd);
      const after = idx + cmd.length;
      if (/[a-zA-Z]/.test(s[after] || '')) break;
      const arg = readBraceGroup(s, after);
      if (arg) {
        s = s.slice(0, idx) + open + arg.content + close + s.slice(arg.end);
      } else {
        // Standalone switch like {\Huge Text} — replace just command token
        s = s.slice(0, idx) + s.slice(after);
      }
    }
  }

  // Handle {\Huge \textbf{...}} leftover grouping braces gracefully
  s = s.replace(/\\hfill/g, '<span class="tex-hfill"></span>');
  s = s.replace(/\\\\(\[[^\]]*\])?/g, '<br />');
  s = s.replace(/\\vspace\{[^}]*\}/g, '');
  s = s.replace(/\\hspace\{[^}]*\}/g, ' ');
  s = s.replace(/\\noindent/g, '');
  s = s.replace(/\\centering/g, '');
  s = s.replace(/\\raggedright/g, '');
  s = s.replace(/\\quad/g, '&nbsp;&nbsp;');
  s = s.replace(/\\qquad/g, '&nbsp;&nbsp;&nbsp;&nbsp;');
  s = s.replace(/\{([^{}]+)\}/g, '$1');

  return s;
}

export function compileLatexToPreview(source: string): CompiledLatexResult {
  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const warnings: string[] = [];
  const errors: string[] = [];

  if (!source || !source.trim()) {
    return {
      html: '<p class="tex-muted">Start typing LaTeX on the left to compile your resume preview.</p>',
      plainText: '',
      warnings: ['Document is empty.'],
      errors: [],
      compileTimeMs: 0,
    };
  }

  // Check brace balance
  let balance = 0;
  for (let i = 0; i < source.length; i++) {
    if (source[i] === '\\' && i + 1 < source.length) {
      i++;
      continue;
    }
    if (source[i] === '{') balance++;
    else if (source[i] === '}') balance--;
  }
  if (balance !== 0) {
    errors.push(`Unbalanced curly braces detected (net balance: ${balance > 0 ? '+' : ''}${balance}).`);
  }

  // Strip comments (not escaped \%)
  const stripped = source
    .split('\n')
    .map((line) => {
      let out = '';
      for (let i = 0; i < line.length; i++) {
        if (line[i] === '%' && line[i - 1] !== '\\') break;
        out += line[i];
      }
      return out;
    })
    .join('\n');

  // Extract body between \begin{document} and \end{document} if present
  let body = stripped;
  const docStart = stripped.indexOf('\\begin{document}');
  const docEnd = stripped.lastIndexOf('\\end{document}');
  if (docStart !== -1 && docEnd !== -1 && docEnd > docStart) {
    body = stripped.slice(docStart + '\\begin{document}'.length, docEnd);
  } else if (docStart !== -1 && docEnd === -1) {
    warnings.push('Missing \\end{document} — rendering content until end of file.');
    body = stripped.slice(docStart + '\\begin{document}'.length);
  } else {
    warnings.push('No \\begin{document} environment found — rendering snippet directly.');
  }

  // Check itemize balance
  const beginItemize = (body.match(/\\begin\{itemize\}/g) || []).length;
  const endItemize = (body.match(/\\end\{itemize\}/g) || []).length;
  if (beginItemize !== endItemize) {
    errors.push(`Mismatched itemize environments: ${beginItemize} \\begin{itemize} vs ${endItemize} \\end{itemize}.`);
  }

  // Remove \newcommand definitions inside body if any
  body = body.replace(/\\newcommand\{[^}]+\}(?:\[\d+\])?\{[^{}]*\}/g, '');
  body = body.replace(/\\pagestyle\{[^}]*\}/g, '');
  body = body.replace(/\\resumeSubHeadingListStart/g, '');
  body = body.replace(/\\resumeSubHeadingListEnd/g, '');
  body = body.replace(/\\resumeItemListStart/g, '\\begin{itemize}');
  body = body.replace(/\\resumeItemListEnd/g, '\\end{itemize}');

  // Render sequentially through tokens
  const htmlParts: string[] = [];
  let i = 0;

  while (i < body.length) {
    // Center block
    if (body.startsWith('\\begin{center}', i)) {
      const end = body.indexOf('\\end{center}', i);
      if (end !== -1) {
        const inner = body.slice(i + '\\begin{center}'.length, end).trim();
        const lines = inner
          .split(/\\\\(?:\[[^\]]*\])?/)
          .map((l) => l.trim())
          .filter(Boolean);
        const headerHtml = lines
          .map((line, idx) =>
            idx === 0
              ? `<h1 class="tex-name">${formatInlineLatex(line)}</h1>`
              : `<div class="tex-subhead">${formatInlineLatex(line)}</div>`
          )
          .join('');
        htmlParts.push(`<div class="tex-center">${headerHtml}</div>`);
        i = end + '\\end{center}'.length;
        continue;
      }
    }

    // \section{...}
    if (body.startsWith('\\section', i)) {
      const after = i + 8;
      const skipStar = body[after] === '*' ? after + 1 : after;
      const arg = readBraceGroup(body, skipStar);
      if (arg) {
        htmlParts.push(`<h2 class="tex-section">${formatInlineLatex(arg.content)}</h2>`);
        i = arg.end;
        continue;
      }
    }

    // \subsection{...}
    if (body.startsWith('\\subsection', i)) {
      const after = i + 11;
      const skipStar = body[after] === '*' ? after + 1 : after;
      const arg = readBraceGroup(body, skipStar);
      if (arg) {
        htmlParts.push(`<h3 class="tex-subsection">${formatInlineLatex(arg.content)}</h3>`);
        i = arg.end;
        continue;
      }
    }

    // \resumeSubheading{a}{b}{c}{d}
    if (body.startsWith('\\resumeSubheading', i)) {
      const a1 = readBraceGroup(body, i + '\\resumeSubheading'.length);
      const a2 = a1 ? readBraceGroup(body, a1.end) : null;
      const a3 = a2 ? readBraceGroup(body, a2.end) : null;
      const a4 = a3 ? readBraceGroup(body, a3.end) : null;
      if (a1 && a2 && a3 && a4) {
        htmlParts.push(
          `<div class="tex-entry">
            <div class="tex-row"><strong>${formatInlineLatex(a1.content)}</strong><span>${formatInlineLatex(a2.content)}</span></div>
            <div class="tex-row tex-row-sub"><em>${formatInlineLatex(a3.content)}</em><em>${formatInlineLatex(a4.content)}</em></div>
          </div>`
        );
        i = a4.end;
        continue;
      }
    }

    // \resumeProjectHeading{left}{right}
    if (body.startsWith('\\resumeProjectHeading', i)) {
      const a1 = readBraceGroup(body, i + '\\resumeProjectHeading'.length);
      const a2 = a1 ? readBraceGroup(body, a1.end) : null;
      if (a1 && a2) {
        htmlParts.push(
          `<div class="tex-entry">
            <div class="tex-row"><span>${formatInlineLatex(a1.content)}</span><span>${formatInlineLatex(a2.content)}</span></div>
          </div>`
        );
        i = a2.end;
        continue;
      }
    }

    // \begin{itemize} ... \end{itemize}
    if (body.startsWith('\\begin{itemize}', i)) {
      const end = body.indexOf('\\end{itemize}', i);
      if (end !== -1) {
        const inner = body.slice(i + '\\begin{itemize}'.length, end);
        const items: string[] = [];
        let cursor = 0;
        while (cursor < inner.length) {
          const rIdx = inner.indexOf('\\resumeItem', cursor);
          const iIdx = inner.indexOf('\\item', cursor);
          if (rIdx !== -1 && (iIdx === -1 || rIdx < iIdx)) {
            const arg = readBraceGroup(inner, rIdx + '\\resumeItem'.length);
            if (arg) {
              items.push(`<li>${formatInlineLatex(arg.content.trim())}</li>`);
              cursor = arg.end;
              continue;
            }
          }
          if (iIdx !== -1) {
            const nextR = inner.indexOf('\\resumeItem', iIdx + 5);
            const nextI = inner.indexOf('\\item', iIdx + 5);
            let sliceEnd = inner.length;
            if (nextR !== -1 && nextR < sliceEnd) sliceEnd = nextR;
            if (nextI !== -1 && nextI < sliceEnd) sliceEnd = nextI;
            const rawItem = inner.slice(iIdx + 5, sliceEnd).replace(/^\[[^\]]*\]/, '').trim();
            if (rawItem) items.push(`<li>${formatInlineLatex(rawItem)}</li>`);
            cursor = sliceEnd;
            continue;
          }
          break;
        }
        if (items.length > 0) {
          htmlParts.push(`<ul class="tex-list">${items.join('')}</ul>`);
        }
        i = end + '\\end{itemize}'.length;
        continue;
      }
    }

    // Next newline paragraph chunk
    const nextCmdCandidates = [
      body.indexOf('\\begin{center}', i + 1),
      body.indexOf('\\section', i + 1),
      body.indexOf('\\subsection', i + 1),
      body.indexOf('\\resumeSubheading', i + 1),
      body.indexOf('\\resumeProjectHeading', i + 1),
      body.indexOf('\\begin{itemize}', i + 1),
    ].filter((n) => n !== -1);
    const nextStop = nextCmdCandidates.length > 0 ? Math.min(...nextCmdCandidates) : body.length;
    const chunk = body.slice(i, nextStop).trim();
    if (chunk) {
      const paragraphs = chunk
        .split(/\n\s*\n+/)
        .map((p) => p.trim())
        .filter(Boolean);
      for (const p of paragraphs) {
        htmlParts.push(`<p class="tex-para">${formatInlineLatex(p)}</p>`);
      }
    }
    i = nextStop;
  }

  const html = htmlParts.join('\n');
  const plainText = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<li>/gi, '• ')
    .replace(/<\/(h[1-6]|p|div)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#37;/g, '%')
    .replace(/&#38;|&amp;/g, '&')
    .replace(/&#36;/g, '$')
    .replace(/&#35;/g, '#')
    .replace(/&#95;/g, '_')
    .replace(/&ndash;/g, '–')
    .replace(/&middot;/g, '·')
    .replace(/&nbsp;/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return {
    html,
    plainText,
    warnings,
    errors,
    compileTimeMs: Math.max(1, Math.round(endTime - startTime)),
  };
}
