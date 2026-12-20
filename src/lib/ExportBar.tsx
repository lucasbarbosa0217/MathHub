import React, { useState } from 'react';
import { downloadPng, copyPng, type ExportOptions } from './export';

interface ExportBarProps {
  /** Referência ao bloco a ser exportado. */
  captureRef: React.RefObject<HTMLDivElement | null>;
  /** Prefixo do nome do arquivo (ex.: "fracao-3-4"). */
  filename: string;
  /** Opções de exportação (fundo, escala). */
  options?: ExportOptions;
}

type Feedback = { kind: 'ok' | 'err'; msg: string } | null;

/**
 * Barra de ações de exportação usada por todas as ferramentas.
 * Substitui as três implementações duplicadas que existiam antes.
 */
export function ExportBar({ captureRef, filename, options }: ExportBarProps) {
  const [feedback, setFeedback] = useState<Feedback>(null);

  const flash = (f: Feedback) => {
    setFeedback(f);
    window.setTimeout(() => setFeedback(null), 2200);
  };

  const handleDownload = async () => {
    const ok = await downloadPng(captureRef.current, filename, options);
    flash(
      ok
        ? { kind: 'ok', msg: 'PNG baixado.' }
        : { kind: 'err', msg: 'Não foi possível gerar o PNG.' },
    );
  };

  const handleCopy = async () => {
    const ok = await copyPng(captureRef.current, options);
    flash(
      ok
        ? { kind: 'ok', msg: 'Imagem copiada.' }
        : { kind: 'err', msg: 'Não foi possível copiar.' },
    );
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
      <button
        className="btn btn-primary"
        style={{ fontSize: '0.82rem', padding: '0.4rem 0.9rem' }}
        onClick={handleDownload}
      >
        ⬇ Baixar PNG
      </button>
      <button
        className="btn btn-secondary"
        style={{ fontSize: '0.82rem', padding: '0.4rem 0.9rem' }}
        onClick={handleCopy}
      >
        📋 Copiar imagem
      </button>
      {feedback && (
        <span
          style={{
            fontSize: '0.78rem',
            color: feedback.kind === 'ok' ? 'var(--success)' : 'var(--error)',
          }}
        >
          {feedback.msg}
        </span>
      )}
    </div>
  );
}
