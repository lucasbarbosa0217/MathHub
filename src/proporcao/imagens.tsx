import React, { useState, useRef, createContext, useContext } from 'react';
import { ExportBar } from '../lib/ExportBar';
import { StylePanel } from '../lib/StylePanel';
import { useCaptureStyle, type CaptureStyleComputed } from '../lib/useCaptureStyle';
import type { ExportOptions } from '../lib/export';

// ─── Estilo de captura compartilhado pelas ferramentas de imagem ──────────────

interface PropStyle {
  computed: CaptureStyleComputed;
  exportOptions: ExportOptions;
  /** Estilo base do cartão de captura (fundo, fonte, borda do painel). */
  cardStyle: React.CSSProperties;
  /** Cor de fundo do cabeçalho das tabelas (editável pelo painel). */
  headerBg: string;
  /** Cor de fundo das células das tabelas (editável pelo painel). */
  cellBg: string;
}

const PropStyleContext = createContext<PropStyle>({
  computed: {
    fill: '', fill2: '', emptyFill: '', border: 'transparent',
    borderWidth: 0, fontScale: 1, textColor: '#1a2032', fontFamily: undefined, hideLabels: false,
  },
  exportOptions: { background: 'white', scale: 2 },
  cardStyle: { background: '#ffffff' },
  headerBg: '#e8f0fe',
  cellBg: '#f7f9ff',
});

const usePropStyle = () => useContext(PropStyleContext);

/** Texto editável in-place dentro das imagens geradas. */
function EditableArea({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div contentEditable suppressContentEditableWarning spellCheck={false} style={{ outline: 'none', ...style }}>
      {children}
    </div>
  );
}

/** ExportBar que puxa as opções de exportação do contexto de Proporção. */
function ToolExportBar({ captureRef, filename, disabled, hint }: {
  captureRef: React.RefObject<HTMLDivElement | null>;
  filename: string;
  disabled?: boolean;
  hint?: string;
}) {
  const { exportOptions } = usePropStyle();
  if (disabled) {
    return (
      <div style={{ marginBottom: '0.75rem', fontSize: '0.82rem', color: 'var(--text-3)' }}>
        {hint}
      </div>
    );
  }
  return <ExportBar captureRef={captureRef} filename={filename} options={exportOptions} />;
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label
      style={{
        display: 'block',
        fontSize: '0.82rem',
        color: 'var(--text-3)',
        marginBottom: 5,
        fontWeight: 500,
      }}
    >
      {children}
    </label>
  );
}

function FieldInput({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ width: '100%' }}
      />
    </div>
  );
}

// ─── Ferramenta 1: Regra de Três Simples ─────────────────────────────────────

/** Seta vertical indicando o sentido da grandeza na proporção. */
function R3Arrow({ down, color }: { down: boolean; color: string }) {
  // seta para baixo (down) ou para cima, cobrindo a altura das duas linhas
  return (
    <svg width="24" height="70" viewBox="0 0 24 70" style={{ display: 'block' }}>
      <line x1="12" y1={down ? 6 : 64} x2="12" y2={down ? 64 : 6} stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      <polyline
        points={down ? '5,56 12,64 19,56' : '5,14 12,6 19,14'}
        fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
      />
    </svg>
  );
}

function SimpleR3Tool() {
  const [g1, setG1] = useState('Grandeza 1');
  const [g2, setG2] = useState('Grandeza 2');
  const [a1, setA1] = useState('');
  const [b1, setB1] = useState('');
  const [a2, setA2] = useState('');
  const [tipo, setTipo] = useState<'direta' | 'inversa'>('direta');
  const captureRef = useRef<HTMLDivElement>(null);

  const numA1 = parseFloat(a1);
  const numB1 = parseFloat(b1);
  const numA2 = parseFloat(a2);
  const hasAll =
    !isNaN(numA1) && !isNaN(numB1) && !isNaN(numA2) && numA1 !== 0;

  const fmt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 4 });

  let result: number | null = null;
  let formula = '';
  // Fator de escala k que leva A1 -> A2. Na proporção direta o MESMO k leva
  // B1 -> x; na inversa, o fator inverso (1/k) é que age em B.
  const k = hasAll ? numA2 / numA1 : null;
  if (hasAll) {
    if (tipo === 'direta') {
      result = (numA2 * numB1) / numA1;
      formula = `x = (${fmt(numB1)} × ${fmt(numA2)}) ÷ ${fmt(numA1)} = ${fmt(result)}`;
    } else {
      result = (numA1 * numB1) / numA2;
      formula = `x = (${fmt(numB1)} × ${fmt(numA1)}) ÷ ${fmt(numA2)} = ${fmt(result)}`;
    }
  }

  const { cardStyle, headerBg, cellBg } = usePropStyle();
  const captureStyle: React.CSSProperties = {
    ...cardStyle,
    padding: '1.5rem',
    borderRadius: 8,
    display: 'inline-block',
    minWidth: 340,
  };

  return (
    <div>
      <div
        className="form-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '0.75rem',
          marginBottom: '1rem',
        }}
      >
        <FieldInput
          label="Nome da Grandeza 1"
          value={g1}
          onChange={setG1}
          placeholder="ex: Quantidade (kg)"
        />
        <FieldInput
          label="Nome da Grandeza 2"
          value={g2}
          onChange={setG2}
          placeholder="ex: Preço (R$)"
        />
        <FieldInput
          label={`Valor A₁ (${g1})`}
          value={a1}
          onChange={setA1}
          type="number"
          placeholder="ex: 5"
        />
        <FieldInput
          label={`Valor B₁ (${g2})`}
          value={b1}
          onChange={setB1}
          type="number"
          placeholder="ex: 20"
        />
        <FieldInput
          label={`Valor A₂ (${g1})`}
          value={a2}
          onChange={setA2}
          type="number"
          placeholder="ex: 8"
        />
        <div>
          <Label>Tipo de proporção</Label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {(['direta', 'inversa'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTipo(t)}
                style={{
                  flex: 1,
                  padding: '0.45rem',
                  borderRadius: 6,
                  fontSize: '0.85rem',
                  background:
                    tipo === t
                      ? t === 'direta'
                        ? 'rgba(79,142,247,0.15)'
                        : 'rgba(245,166,35,0.15)'
                      : 'var(--bg-3)',
                  color:
                    tipo === t
                      ? t === 'direta'
                        ? 'var(--accent)'
                        : 'var(--warning)'
                      : 'var(--text-3)',
                  border:
                    tipo === t
                      ? `1px solid ${t === 'direta' ? 'var(--accent)' : 'var(--warning)'}`
                      : '1px solid var(--border)',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                  fontWeight: tipo === t ? 600 : 400,
                }}
              >
                {t === 'direta' ? '↕ Direta' : '↕↕ Inversa'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Capture area */}
      <div
        ref={captureRef}
        style={captureStyle}
      >
        <EditableArea
          style={{
            fontFamily: 'inherit',
            color: 'inherit',
          }}
        >
          <div
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: tipo === 'direta' ? '#4f8ef7' : '#f5a623',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              marginBottom: '0.75rem',
            }}
          >
            Regra de Três {tipo === 'direta' ? 'Direta' : 'Inversa'}
          </div>

          {/* Tabela de razão com setas de sentido + fator de escala */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            {/* Seta da 1ª grandeza (sempre "para baixo" = de cima para baixo) */}
            <R3Arrow down color={tipo === 'direta' ? '#4f8ef7' : '#f5a623'} />

            {/* Tabela das duas grandezas */}
            <table
              style={{
                borderCollapse: 'collapse',
                fontSize: '1rem',
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              <thead>
                <tr>
                  {[g1, g2].map((g, i) => (
                    <th key={i} style={{ background: headerBg, color: '#1a5aad', padding: '0.5rem 1.1rem', border: '1px solid #c5d5f7', fontWeight: 700, fontSize: '0.82rem', fontFamily: "'Inter', sans-serif" }}>{g}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ padding: '0.55rem 1.1rem', border: '1px solid #d0d8ea', textAlign: 'center', background: cellBg, color: '#1a2032', fontWeight: 600 }}>{a1 || '—'}</td>
                  <td style={{ padding: '0.55rem 1.1rem', border: '1px solid #d0d8ea', textAlign: 'center', background: cellBg, color: '#1a2032', fontWeight: 600 }}>{b1 || '—'}</td>
                </tr>
                <tr>
                  <td style={{ padding: '0.55rem 1.1rem', border: '1px solid #d0d8ea', textAlign: 'center', background: cellBg, color: '#1a2032', fontWeight: 600 }}>{a2 || '—'}</td>
                  <td style={{ padding: '0.55rem 1.1rem', border: '1px solid #c5d5f7', textAlign: 'center', background: result !== null ? '#fffde7' : cellBg, color: result !== null ? '#b45309' : '#9ba8bf', fontWeight: 700 }}>
                    {result !== null ? fmt(result) : 'x'}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Seta da 2ª grandeza: mesmo sentido na direta, oposto na inversa */}
            <R3Arrow down={tipo === 'direta'} color={tipo === 'direta' ? '#4f8ef7' : '#f5a623'} />

            {/* Coluna do fator de escala: mostra o mesmo fator agindo nas duas
                grandezas (direta) ou o fator inverso na 2ª (inversa) */}
            {hasAll && k !== null && (
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4, minWidth: 78 }}>
                <div style={{ fontSize: '0.7rem', color: '#6b7a99', textAlign: 'center', fontFamily: "'Inter', sans-serif" }}>
                  mesmo fator
                </div>
                <div style={{
                  background: tipo === 'direta' ? '#e8f0fe' : '#fff4e5',
                  border: `1px solid ${tipo === 'direta' ? '#4f8ef7' : '#f5a623'}`,
                  borderRadius: 6, padding: '0.4rem 0.5rem', textAlign: 'center',
                  color: tipo === 'direta' ? '#1a5aad' : '#b45309', fontWeight: 700,
                  fontFamily: "'JetBrains Mono', monospace", fontSize: '0.9rem',
                }}>
                  {tipo === 'direta' ? `× ${fmt(k)}` : `÷ ${fmt(k)}`}
                </div>
                <div style={{ fontSize: '0.68rem', color: '#6b7a99', textAlign: 'center', lineHeight: 1.3, fontFamily: "'Inter', sans-serif" }}>
                  {tipo === 'direta'
                    ? 'cresce junto'
                    : 'quando uma sobe, a outra desce'}
                </div>
              </div>
            )}
          </div>

          {/* Passo a passo */}
          {formula && (
            <div
              style={{
                marginTop: '1rem',
                background: '#f0f4ff',
                border: '1px solid #c5d5f7',
                borderRadius: 6,
                padding: '0.6rem 0.9rem',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '0.9rem',
                color: '#1a5aad',
                lineHeight: 1.6,
              }}
            >
              <div>{tipo === 'direta' ? `${fmt(numA2)} ÷ ${fmt(numA1)} = ${fmt(k!)}` : `${fmt(numA2)} ÷ ${fmt(numA1)} = ${fmt(k!)} (na inversa, aplicamos o inverso)`}</div>
              <div>{formula}</div>
            </div>
          )}
        </EditableArea>
      </div>

      {/* Exportação */}
      <div style={{ marginTop: '0.75rem' }}>
        <ToolExportBar
          captureRef={captureRef}
          filename="regra-de-tres-simples"
          disabled={!hasAll}
          hint="Preencha A₁, B₁ e A₂ para gerar a tabela."
        />
      </div>
    </div>
  );
}

// ─── Ferramenta 2: Regra de Três Composta ────────────────────────────────────

interface ComposedRow {
  name: string;
  val1: string;
  val2: string;
  type: 'D' | 'I';
}

function ComposedR3Tool() {
  const [base, setBase] = useState('');
  const [baseName, setBaseName] = useState('Resultado');
  const [rows, setRows] = useState<ComposedRow[]>([
    { name: 'Grandeza 1', val1: '', val2: '', type: 'D' },
    { name: 'Grandeza 2', val1: '', val2: '', type: 'D' },
  ]);
  const captureRef = useRef<HTMLDivElement>(null);

  const updateRow = (i: number, field: keyof ComposedRow, value: string) => {
    setRows((prev) => {
      const next = [...prev];
      next[i] = { ...next[i], [field]: value };
      return next;
    });
  };

  const addRow = () => {
    if (rows.length < 5)
      setRows((prev) => [
        ...prev,
        { name: `Grandeza ${prev.length + 1}`, val1: '', val2: '', type: 'D' },
      ]);
  };

  const removeRow = (i: number) => {
    if (rows.length > 1) setRows((prev) => prev.filter((_, j) => j !== i));
  };

  const numBase = parseFloat(base);
  const ratios = rows.map((r) => {
    const v1 = parseFloat(r.val1);
    const v2 = parseFloat(r.val2);
    if (isNaN(v1) || isNaN(v2) || v1 === 0 || v2 === 0) return null;
    return r.type === 'D' ? v2 / v1 : v1 / v2;
  });
  const allValid =
    !isNaN(numBase) && numBase > 0 && ratios.every((r) => r !== null);
  const result = allValid
    ? ratios.reduce((acc, r) => acc! * r!, numBase)
    : null;

  const { cardStyle, headerBg, cellBg } = usePropStyle();
  const captureStyle: React.CSSProperties = {
    ...cardStyle,
    padding: '1.5rem',
    borderRadius: 8,
    display: 'inline-block',
    minWidth: 480,
  };

  return (
    <div>
      {/* Base value */}
      <div
        className="form-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '0.75rem',
          marginBottom: '1rem',
        }}
      >
        <FieldInput
          label="Nome do resultado (grandeza desconhecida)"
          value={baseName}
          onChange={setBaseName}
          placeholder="ex: Peças produzidas"
        />
        <FieldInput
          label="Valor base (situação 1)"
          value={base}
          onChange={setBase}
          type="number"
          placeholder="ex: 80"
        />
      </div>

      {/* Grandezas */}
      <div style={{ marginBottom: '1rem' }}>
        <Label>Grandezas de entrada</Label>
        {rows.map((row, i) => (
          <div
            key={i}
            style={{
              display: 'grid',
              gridTemplateColumns: '1.5fr 1fr 1fr 80px 36px',
              gap: '0.5rem',
              marginBottom: '0.5rem',
              alignItems: 'center',
            }}
          >
            <input
              value={row.name}
              onChange={(e) => updateRow(i, 'name', e.target.value)}
              placeholder={`Grandeza ${i + 1}`}
              style={{ fontSize: '0.88rem', padding: '0.4rem 0.6rem' }}
            />
            <input
              type="number"
              value={row.val1}
              onChange={(e) => updateRow(i, 'val1', e.target.value)}
              placeholder="Sit. 1"
              style={{ fontSize: '0.88rem', padding: '0.4rem 0.6rem' }}
            />
            <input
              type="number"
              value={row.val2}
              onChange={(e) => updateRow(i, 'val2', e.target.value)}
              placeholder="Sit. 2"
              style={{ fontSize: '0.88rem', padding: '0.4rem 0.6rem' }}
            />
            <div style={{ display: 'flex', gap: '0.3rem' }}>
              {(['D', 'I'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => updateRow(i, 'type', t)}
                  style={{
                    flex: 1,
                    padding: '0.3rem 0.3rem',
                    borderRadius: 5,
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    background:
                      row.type === t
                        ? t === 'D'
                          ? 'rgba(79,142,247,0.15)'
                          : 'rgba(245,166,35,0.15)'
                        : 'var(--bg-3)',
                    color:
                      row.type === t
                        ? t === 'D'
                          ? 'var(--accent)'
                          : 'var(--warning)'
                        : 'var(--text-3)',
                    border:
                      row.type === t
                        ? `1px solid ${t === 'D' ? 'rgba(79,142,247,0.4)' : 'rgba(245,166,35,0.4)'}`
                        : '1px solid var(--border)',
                    cursor: 'pointer',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
            <button
              onClick={() => removeRow(i)}
              disabled={rows.length <= 1}
              style={{
                background: 'none',
                border: '1px solid var(--border)',
                borderRadius: 6,
                color: 'var(--text-3)',
                cursor: rows.length <= 1 ? 'default' : 'pointer',
                padding: '0.3rem',
                opacity: rows.length <= 1 ? 0.4 : 1,
                fontSize: '0.9rem',
              }}
            >
              ×
            </button>
          </div>
        ))}
        {rows.length < 5 && (
          <button
            className="btn btn-secondary"
            onClick={addRow}
            style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}
          >
            + Adicionar grandeza
          </button>
        )}
      </div>

      {/* Capture area */}
      <div ref={captureRef} style={captureStyle}>
        <EditableArea style={{ fontFamily: 'inherit', color: 'inherit' }}>
          <div
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: '#4f8ef7',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              marginBottom: '0.75rem',
            }}
          >
            Regra de Três Composta
          </div>

          <table
            style={{
              borderCollapse: 'collapse',
              width: '100%',
              fontSize: '0.9rem',
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    background: headerBg,
                    color: '#1a5aad',
                    padding: '0.45rem 0.75rem',
                    border: '1px solid #c5d5f7',
                    textAlign: 'left',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                  }}
                >
                  Grandeza
                </th>
                <th
                  style={{
                    background: headerBg,
                    color: '#1a5aad',
                    padding: '0.45rem 0.75rem',
                    border: '1px solid #c5d5f7',
                    textAlign: 'center',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                  }}
                >
                  Situação 1
                </th>
                <th
                  style={{
                    background: headerBg,
                    color: '#1a5aad',
                    padding: '0.45rem 0.75rem',
                    border: '1px solid #c5d5f7',
                    textAlign: 'center',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                  }}
                >
                  Situação 2
                </th>
                <th
                  style={{
                    background: headerBg,
                    color: '#1a5aad',
                    padding: '0.45rem 0.75rem',
                    border: '1px solid #c5d5f7',
                    textAlign: 'center',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                  }}
                >
                  Tipo
                </th>
                <th
                  style={{
                    background: headerBg,
                    color: '#1a5aad',
                    padding: '0.45rem 0.75rem',
                    border: '1px solid #c5d5f7',
                    textAlign: 'center',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                  }}
                >
                  Fator
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i}>
                  <td
                    style={{
                      padding: '0.45rem 0.75rem',
                      border: '1px solid #d0d8ea',
                      background: cellBg,
                      color: '#1a2032',
                    }}
                  >
                    {row.name || `Grandeza ${i + 1}`}
                  </td>
                  <td
                    style={{
                      padding: '0.45rem 0.75rem',
                      border: '1px solid #d0d8ea',
                      textAlign: 'center',
                      background: cellBg,
                      color: '#1a2032',
                    }}
                  >
                    {row.val1 || '—'}
                  </td>
                  <td
                    style={{
                      padding: '0.45rem 0.75rem',
                      border: '1px solid #d0d8ea',
                      textAlign: 'center',
                      background: cellBg,
                      color: '#1a2032',
                    }}
                  >
                    {row.val2 || '—'}
                  </td>
                  <td
                    style={{
                      padding: '0.45rem 0.75rem',
                      border: '1px solid #d0d8ea',
                      textAlign: 'center',
                      background:
                        row.type === 'D'
                          ? 'rgba(79,142,247,0.08)'
                          : 'rgba(245,166,35,0.08)',
                      color: row.type === 'D' ? '#1a5aad' : '#b45309',
                      fontWeight: 700,
                    }}
                  >
                    {row.type === 'D' ? 'Direta' : 'Inversa'}
                  </td>
                  <td
                    style={{
                      padding: '0.45rem 0.75rem',
                      border: '1px solid #d0d8ea',
                      textAlign: 'center',
                      background: cellBg,
                      color: '#1a5aad',
                      fontWeight: 700,
                    }}
                  >
                    {row.val1 && row.val2
                      ? (row.type === 'D' ? `× ${row.val2}/${row.val1}` : `× ${row.val1}/${row.val2}`)
                      : '—'}
                  </td>
                </tr>
              ))}
              {/* Result row */}
              <tr>
                <td
                  style={{
                    padding: '0.45rem 0.75rem',
                    border: '1px solid #c5d5f7',
                    background: '#fffde7',
                    color: '#1a2032',
                    fontWeight: 600,
                  }}
                >
                  {baseName}
                </td>
                <td
                  style={{
                    padding: '0.45rem 0.75rem',
                    border: '1px solid #c5d5f7',
                    textAlign: 'center',
                    background: '#fffde7',
                    color: '#1a2032',
                  }}
                >
                  {base || '—'}
                </td>
                <td
                  style={{
                    padding: '0.45rem 0.75rem',
                    border: '1px solid #c5d5f7',
                    textAlign: 'center',
                    background: result !== null ? '#fff8e1' : '#fffde7',
                    color: result !== null ? '#b45309' : '#9ba8bf',
                    fontWeight: 700,
                  }}
                >
                  {result !== null
                    ? result.toLocaleString('pt-BR', {
                        maximumFractionDigits: 4,
                      })
                    : '?'}
                </td>
                <td
                  style={{
                    padding: '0.45rem 0.75rem',
                    border: '1px solid #c5d5f7',
                    background: '#fffde7',
                    textAlign: 'center',
                    color: '#9ba8bf',
                    fontSize: '0.8rem',
                  }}
                >
                  —
                </td>
                <td
                  style={{
                    padding: '0.45rem 0.75rem',
                    border: '1px solid #c5d5f7',
                    background: '#fffde7',
                    textAlign: 'center',
                    color: '#9ba8bf',
                    fontSize: '0.8rem',
                  }}
                >
                  —
                </td>
              </tr>
            </tbody>
          </table>

          {/* Formula */}
          {allValid && result !== null && (
            <div
              style={{
                marginTop: '0.75rem',
                background: '#f0f4ff',
                border: '1px solid #c5d5f7',
                borderRadius: 6,
                padding: '0.5rem 0.9rem',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '0.82rem',
                color: '#1a5aad',
              }}
            >
              x = {base} ×{' '}
              {rows
                .map((r) => {
                  if (r.type === 'D') return `(${r.val2}/${r.val1})`;
                  return `(${r.val1}/${r.val2})`;
                })
                .join(' × ')}{' '}
              = {result.toLocaleString('pt-BR', { maximumFractionDigits: 4 })}
            </div>
          )}
        </EditableArea>
      </div>

      {/* Exportação */}
      <div style={{ marginTop: '0.75rem' }}>
        <ToolExportBar
          captureRef={captureRef}
          filename="regra-de-tres-composta"
          disabled={!allValid}
          hint="Preencha o valor base e as grandezas para gerar a tabela."
        />
      </div>
    </div>
  );
}

// ─── Ferramenta 3: Conversão de Medidas ──────────────────────────────────────

type MeasureType = 'comprimento' | 'massa' | 'capacidade' | 'volume' | 'area' | 'tempo';

interface UnitDef {
  name: string;
  symbol: string;
  toBase: number; // multiply to get base unit
}

const measureData: Record<MeasureType, { label: string; units: UnitDef[]; note?: string }> = {
  // Comprimento — escala decimal completa km hm dam m dm cm mm
  comprimento: {
    label: 'Comprimento',
    units: [
      { name: 'Quilômetro',  symbol: 'km',  toBase: 1000 },
      { name: 'Hectômetro',  symbol: 'hm',  toBase: 100 },
      { name: 'Decâmetro',   symbol: 'dam', toBase: 10 },
      { name: 'Metro',       symbol: 'm',   toBase: 1 },
      { name: 'Decímetro',   symbol: 'dm',  toBase: 0.1 },
      { name: 'Centímetro',  symbol: 'cm',  toBase: 0.01 },
      { name: 'Milímetro',   symbol: 'mm',  toBase: 0.001 },
    ],
  },
  // Massa — kg hg dag g dg cg mg (+ tonelada)
  massa: {
    label: 'Massa',
    units: [
      { name: 'Tonelada',    symbol: 't',   toBase: 1_000_000 },
      { name: 'Quilograma',  symbol: 'kg',  toBase: 1000 },
      { name: 'Hectograma',  symbol: 'hg',  toBase: 100 },
      { name: 'Decagrama',   symbol: 'dag', toBase: 10 },
      { name: 'Grama',       symbol: 'g',   toBase: 1 },
      { name: 'Decigrama',   symbol: 'dg',  toBase: 0.1 },
      { name: 'Centigrama',  symbol: 'cg',  toBase: 0.01 },
      { name: 'Miligrama',   symbol: 'mg',  toBase: 0.001 },
    ],
  },
  // Capacidade (litros) — kL hL daL L dL cL mL — SEPARADO de volume
  capacidade: {
    label: 'Capacidade (litros)',
    note: 'Capacidade mede o conteúdo de um recipiente, em litros. Equivalência com volume: 1 L = 1 dm³, 1 mL = 1 cm³, 1 m³ = 1000 L.',
    units: [
      { name: 'Quilolitro',  symbol: 'kL',  toBase: 1000 },
      { name: 'Hectolitro',  symbol: 'hL',  toBase: 100 },
      { name: 'Decalitro',   symbol: 'daL', toBase: 10 },
      { name: 'Litro',       symbol: 'L',   toBase: 1 },
      { name: 'Decilitro',   symbol: 'dL',  toBase: 0.1 },
      { name: 'Centilitro',  symbol: 'cL',  toBase: 0.01 },
      { name: 'Mililitro',   symbol: 'mL',  toBase: 0.001 },
    ],
  },
  // Volume (metros cúbicos) — escala cúbica (fator 1000) — SEPARADO de capacidade
  volume: {
    label: 'Volume (metros cúbicos)',
    note: 'Volume mede o espaço ocupado, em metros cúbicos. Cada degrau da escala cúbica multiplica/divide por 1000. Equivalência: 1 m³ = 1000 L, 1 dm³ = 1 L, 1 cm³ = 1 mL.',
    units: [
      { name: 'Quilômetro³', symbol: 'km³', toBase: 1_000_000_000 },
      { name: 'Metro³',      symbol: 'm³',  toBase: 1 },
      { name: 'Decímetro³',  symbol: 'dm³', toBase: 0.001 },
      { name: 'Centímetro³', symbol: 'cm³', toBase: 0.000001 },
      { name: 'Milímetro³',  symbol: 'mm³', toBase: 0.000000001 },
    ],
  },
  // Área — escala quadrada (fator 100)
  area: {
    label: 'Área',
    note: 'Cada degrau da escala quadrada multiplica/divide por 100. O hectare (ha) equivale a 1 hm² = 10 000 m².',
    units: [
      { name: 'Quilômetro²', symbol: 'km²', toBase: 1_000_000 },
      { name: 'Hectômetro² (hectare)', symbol: 'hm²', toBase: 10_000 },
      { name: 'Decâmetro² (are)', symbol: 'dam²', toBase: 100 },
      { name: 'Metro²',      symbol: 'm²',  toBase: 1 },
      { name: 'Decímetro²',  symbol: 'dm²', toBase: 0.01 },
      { name: 'Centímetro²', symbol: 'cm²', toBase: 0.0001 },
      { name: 'Milímetro²',  symbol: 'mm²', toBase: 0.000001 },
    ],
  },
  // Tempo
  tempo: {
    label: 'Tempo',
    units: [
      { name: 'Dia',     symbol: 'd',   toBase: 86400 },
      { name: 'Hora',    symbol: 'h',   toBase: 3600 },
      { name: 'Minuto',  symbol: 'min', toBase: 60 },
      { name: 'Segundo', symbol: 's',   toBase: 1 },
    ],
  },
};

function formatNum(n: number): string {
  if (n === 0) return '0';
  if (Math.abs(n) >= 0.001 && Math.abs(n) < 1_000_000_000) {
    return n.toLocaleString('pt-BR', { maximumFractionDigits: 6 });
  }
  return n.toExponential(4).replace('.', ',');
}

function ConversionTool() {
  const [type, setType] = useState<MeasureType>('comprimento');
  const [value, setValue] = useState('');
  const [fromSymbol, setFromSymbol] = useState('m');
  const [toSymbol, setToSymbol] = useState('cm');
  const captureRef = useRef<HTMLDivElement>(null);

  const data = measureData[type];
  const numVal = parseFloat(value.replace(',', '.'));
  const fromUnit = data.units.find((u) => u.symbol === fromSymbol);
  const toUnit = data.units.find((u) => u.symbol === toSymbol);
  const baseValue =
    fromUnit && !isNaN(numVal) ? numVal * fromUnit.toBase : null;

  const { cardStyle, headerBg, cellBg } = usePropStyle();
  const captureStyle: React.CSSProperties = {
    ...cardStyle,
    padding: '1.5rem',
    borderRadius: 8,
    display: 'inline-block',
    minWidth: 400,
  };

  return (
    <div>
      {/* Type selector */}
      <div style={{ marginBottom: '1rem' }}>
        <Label>Tipo de medida</Label>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {(Object.keys(measureData) as MeasureType[]).map((t) => (
            <button
              key={t}
              onClick={() => {
                setType(t);
                setFromSymbol(measureData[t].units[0].symbol);
                setToSymbol(measureData[t].units[1].symbol);
              }}
              style={{
                padding: '0.4rem 0.75rem',
                borderRadius: 6,
                fontSize: '0.82rem',
                background:
                  type === t ? 'var(--accent-soft)' : 'var(--bg-3)',
                color: type === t ? 'var(--accent)' : 'var(--text-3)',
                border:
                  type === t
                    ? '1px solid rgba(79,142,247,0.3)'
                    : '1px solid var(--border)',
                cursor: 'pointer',
                fontWeight: type === t ? 600 : 400,
                transition: 'all 0.15s',
              }}
            >
              {measureData[t].label}
            </button>
          ))}
        </div>
      </div>

      {/* Value + units */}
      <div
        className="form-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: '0.75rem',
          marginBottom: '1.25rem',
        }}
      >
        <FieldInput
          label="Valor"
          value={value}
          onChange={setValue}
          type="text"
          placeholder="ex: 2,5"
        />
        <div>
          <Label>Unidade de origem</Label>
          <select
            value={fromSymbol}
            onChange={(e) => setFromSymbol(e.target.value)}
            style={{ width: '100%' }}
          >
            {data.units.map((u) => (
              <option key={u.symbol} value={u.symbol}>
                {u.symbol} — {u.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label>Unidade destino (destaque)</Label>
          <select
            value={toSymbol}
            onChange={(e) => setToSymbol(e.target.value)}
            style={{ width: '100%' }}
          >
            {data.units.map((u) => (
              <option key={u.symbol} value={u.symbol}>
                {u.symbol} — {u.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Capture area */}
      <div ref={captureRef} style={captureStyle}>
        <EditableArea style={{ fontFamily: 'inherit', color: 'inherit' }}>
          <div
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: '#4f8ef7',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              marginBottom: '0.75rem',
            }}
          >
            Tabela de Conversão — {data.label}
          </div>

          {data.note && (
            <div
              style={{
                marginBottom: '0.75rem',
                background: '#f0f4ff',
                border: '1px solid #c5d5f7',
                borderRadius: 6,
                padding: '0.5rem 0.75rem',
                fontSize: '0.78rem',
                color: '#1a5aad',
                lineHeight: 1.5,
                maxWidth: 440,
              }}
            >
              ℹ️ {data.note}
            </div>
          )}

          <table
            style={{
              borderCollapse: 'collapse',
              width: '100%',
              fontSize: '0.9rem',
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    background: headerBg,
                    color: '#1a5aad',
                    padding: '0.45rem 0.75rem',
                    border: '1px solid #c5d5f7',
                    textAlign: 'left',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                  }}
                >
                  Unidade
                </th>
                <th
                  style={{
                    background: headerBg,
                    color: '#1a5aad',
                    padding: '0.45rem 0.75rem',
                    border: '1px solid #c5d5f7',
                    textAlign: 'center',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                  }}
                >
                  Símbolo
                </th>
                <th
                  style={{
                    background: headerBg,
                    color: '#1a5aad',
                    padding: '0.45rem 0.75rem',
                    border: '1px solid #c5d5f7',
                    textAlign: 'right',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                  }}
                >
                  Valor convertido
                </th>
              </tr>
            </thead>
            <tbody>
              {data.units.map((u) => {
                const converted =
                  baseValue !== null ? baseValue / u.toBase : null;
                const isFrom = u.symbol === fromSymbol;
                const isTo = u.symbol === toSymbol;
                return (
                  <tr key={u.symbol}>
                    <td
                      style={{
                        padding: '0.45rem 0.75rem',
                        border: '1px solid #d0d8ea',
                        background: isTo
                          ? '#fffde7'
                          : isFrom
                          ? '#f0f4ff'
                          : cellBg,
                        color: '#1a2032',
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: isTo || isFrom ? 600 : 400,
                      }}
                    >
                      {u.name}
                      {isFrom && (
                        <span
                          style={{
                            marginLeft: 6,
                            fontSize: '0.72rem',
                            color: '#4f8ef7',
                            fontWeight: 700,
                          }}
                        >
                          ← origem
                        </span>
                      )}
                      {isTo && (
                        <span
                          style={{
                            marginLeft: 6,
                            fontSize: '0.72rem',
                            color: '#b45309',
                            fontWeight: 700,
                          }}
                        >
                          ← destino
                        </span>
                      )}
                    </td>
                    <td
                      style={{
                        padding: '0.45rem 0.75rem',
                        border: '1px solid #d0d8ea',
                        textAlign: 'center',
                        background: isTo
                          ? '#fffde7'
                          : isFrom
                          ? '#f0f4ff'
                          : cellBg,
                        color: '#1a5aad',
                        fontWeight: 600,
                      }}
                    >
                      {u.symbol}
                    </td>
                    <td
                      style={{
                        padding: '0.45rem 0.75rem',
                        border: '1px solid #d0d8ea',
                        textAlign: 'right',
                        background: isTo
                          ? '#fff8e1'
                          : isFrom
                          ? '#edf2ff'
                          : cellBg,
                        color: isTo
                          ? '#b45309'
                          : converted !== null
                          ? '#1a2032'
                          : '#9ba8bf',
                        fontWeight: isTo ? 700 : 400,
                      }}
                    >
                      {converted !== null ? formatNum(converted) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Highlight result */}
          {baseValue !== null && toUnit && (
            <div
              style={{
                marginTop: '0.75rem',
                background: '#fff8e1',
                border: '1px solid #f5c518',
                borderRadius: 6,
                padding: '0.6rem 0.9rem',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '0.9rem',
                color: '#b45309',
                fontWeight: 600,
              }}
            >
              {value} {fromSymbol} ={' '}
              {formatNum(baseValue / toUnit.toBase)} {toSymbol}
            </div>
          )}
        </EditableArea>
      </div>

      {/* Exportação */}
      <div style={{ marginTop: '0.75rem' }}>
        <ToolExportBar
          captureRef={captureRef}
          filename="conversao-de-medidas"
          disabled={baseValue === null}
          hint="Informe um valor numérico para gerar a tabela."
        />
      </div>
    </div>
  );
}

// ─── Page component ───────────────────────────────────────────────────────────

export type PropTool = 'simples' | 'composta' | 'conversao';

export const propToolMeta: Record<PropTool, { label: string; icon: string; desc: string }> = {
  simples:   { label: 'Regra de Três Simples',  icon: '↕', desc: 'Tabela de razão com fator de escala' },
  composta:  { label: 'Regra de Três Composta', icon: '⇶', desc: 'Múltiplas grandezas D/I' },
  conversao: { label: 'Conversão de Medidas',   icon: '⚖', desc: 'Tabela completa de conversão' },
};

function resolveCardBackground(style: ReturnType<typeof useCaptureStyle>['style']): string {
  switch (style.background) {
    case 'transparent': return 'transparent';
    case 'custom':      return style.customColor;
    case 'white':
    default:            return '#ffffff';
  }
}

export function ImagensProporcaoPage({ activeTool }: { activeTool: PropTool }) {
  const { style, update, reset, computed } = useCaptureStyle({
    background: 'white', borderColor: '#d0d8ea', borderWidth: 1,
    fillColor: '#e8f0fe', emptyColor: '#f7f9ff',
  });

  const propStyle: PropStyle = {
    computed,
    exportOptions: { background: style.background, customColor: style.customColor, scale: style.scale },
    cardStyle: {
      background: resolveCardBackground(style),
      color: computed.textColor,
      fontFamily: computed.fontFamily ?? "'Inter', sans-serif",
      fontSize: `${computed.fontScale}em`,
      border: computed.borderWidth > 0 ? `${computed.borderWidth}px solid ${computed.border}` : undefined,
    },
    headerBg: computed.fill,
    cellBg: computed.emptyFill,
  };

  const meta = propToolMeta[activeTool];

  return (
    <PropStyleContext.Provider value={propStyle}>
    <div className="tool-layout" style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden' }}>
      <main style={{ flex: 1, padding: '2rem 2.5rem', overflowY: 'auto' }}>
        <div key={activeTool} className="animate-fade">
          <h2 style={{ marginBottom: '0.4rem' }}>{meta.icon} {meta.label}</h2>
          <p style={{ marginBottom: '1.5rem', color: 'var(--text-3)', fontSize: '0.9rem' }}>{meta.desc}</p>
          <div className="card">
            {activeTool === 'simples' && <SimpleR3Tool />}
            {activeTool === 'composta' && <ComposedR3Tool />}
            {activeTool === 'conversao' && <ConversionTool />}
          </div>
        </div>
      </main>

      <StylePanel style={style} update={update} reset={reset} showLabels={false} />
    </div>
    </PropStyleContext.Provider>
  );
}
