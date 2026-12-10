import { useState, useRef, useLayoutEffect } from 'react';
import { markdownToSafeHtml, exportPdf, exportWord } from '../utils/exporters';
export default function MarkdownEditor({ text, setText }) {
  const ref = useRef(null);
  const [format, setFormat] = useState('pdf');
  const [busy, setBusy] = useState(false);

  const pendingSel = useRef(null);

  useLayoutEffect(() => {
    if (pendingSel.current && ref.current) {
      const [s, e] = pendingSel.current;
      ref.current.focus();
      ref.current.setSelectionRange(s, e);
      pendingSel.current = null;
    }
  });

  const update = (newText, selStart, selEnd = selStart) => {
    pendingSel.current = [selStart, selEnd];
    setText(newText);
  };

  const wrap = (before, after = '') => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const sel = text.slice(start, end) || 'text';
    update(
      text.slice(0, start) + before + sel + after + text.slice(end),
      start + before.length,
      start + before.length + sel.length
    );
  };

  const linePrefix = (prefix) => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const lineStart = text.lastIndexOf('\n', start - 1) + 1;
    update(text.slice(0, lineStart) + prefix + text.slice(lineStart), start + prefix.length);
  };

  const handleKeyDown = (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
    const el = ref.current;
    const pos = el.selectionStart;
    if (pos !== el.selectionEnd) return;

    const lineStart = text.lastIndexOf('\n', pos - 1) + 1;
    const m = text.slice(lineStart, pos).match(/^(\s*)(-|\*|\d+\.)\s(.*)$/);
    if (!m) return;

    e.preventDefault();
    const [, indent, marker, content] = m;
    const lineEnd = text.indexOf('\n', pos);
    const rest = text.slice(pos, lineEnd === -1 ? text.length : lineEnd);

    if (!content.trim() && !rest.trim()) {
      update(text.slice(0, lineStart) + text.slice(pos), lineStart);
    } else {
      const next = /^\d+\.$/.test(marker) ? `${parseInt(marker, 10) + 1}. ` : `${marker} `;
      const insert = '\n' + indent + next;
      update(text.slice(0, pos) + insert + text.slice(pos), pos + insert.length);
    }
  };

  const copyHtml = async () => {
    try {
      await navigator.clipboard.writeText(markdownToSafeHtml(text));
    } catch {
    }
  };

  const handleExport = async () => {
    if (!text.trim()) return;
    setBusy(true);
    try {
      const html = markdownToSafeHtml(text);
      if (format === 'pdf') await exportPdf(html, 'document');
      else exportWord(html, 'document');
    } catch (err) {
      alert('Export failed: ' + err.message);
    } finally {
      setBusy(false);
    }
  };

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="card">
      <div className="card-head">
        <h2>Markdown Editor</h2>
        <span className="muted">{text.length} chars · {words} words</span>
      </div>

      <div className="toolbar">
        <button onClick={() => linePrefix('# ')}>H1</button>
        <button onClick={() => wrap('**', '**')}><b>B</b></button>
        <button onClick={() => wrap('*', '*')}><i>I</i></button>
        <button onClick={() => linePrefix('- ')}>• List</button>
        <button onClick={() => linePrefix('> ')}>Quote</button>
      </div>

      <textarea
        ref={ref}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Write markdown here..."
        aria-label="Markdown text"
      />

      <div className="meta-row">
        <span className="muted">Draft auto-saves</span>
        <span className="group">
          <button className="btn-ghost" onClick={() => setText('')}>Clear</button>
          <button className="btn-ghost" onClick={copyHtml}>Copy HTML</button>
        </span>
      </div>

      <div className="meta-row">
        <span className="muted">Export</span>
        <span className="group">
          <select value={format} onChange={(e) => setFormat(e.target.value)} aria-label="Export format">
            <option value="pdf">PDF (.pdf)</option>
            <option value="word">Word (.doc)</option>
          </select>
          <button className="btn-dark" onClick={handleExport} disabled={busy || !text.trim()}>
            {busy ? 'Exporting...' : 'Export'}
          </button>
        </span>
      </div>

      <div className="preview" dangerouslySetInnerHTML={{ __html: markdownToSafeHtml(text) }} />
    </div>
  );
}
