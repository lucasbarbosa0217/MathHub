/**
 * Equações — modelo de balança, com editor matemático (MathLive).
 *
 * Resolve qualquer equação do 1º grau digitada no editor visual. Cada passo
 * aplica a MESMA operação inversa aos dois lados da balança (mantendo o
 * equilíbrio), destacando o termo que é REMOVIDO de cada lado.
 *
 * Modo objetos: quando os valores são inteiros positivos, os números e o x
 * podem ser representados por objetos (frutas / pesinhos), como nas aulas de
 * balança. Com negativos ou frações, cai automaticamente no modo número.
 *
 * Referências didáticas (conteúdo reformulado para conformidade de licença):
 * - Balança / operações inversas: livephysics.com, learningcorner.co, libretexts.org
 */
import { useState, useRef } from 'react';
import { ExportBar } from '../lib/ExportBar';
import { StylePanel } from '../lib/StylePanel';
import { useCaptureStyle } from '../lib/useCaptureStyle';
import { MathField, type MathFieldHandle } from './MathField';
import { parseEquation } from './solveLinear';

/* ── Resolução passo a passo ────────────────────────────────────────────────── */

interface SideState { x: number; k: number }
interface Step {
  op: string;               // ex.: "− 3 dos dois lados"
  removed: { x: number; k: number }; // o que foi retirado (para destacar)
  left: SideState;
  right: SideState;
}
interface Solution {
  steps: Step[];
  result: number | null;
  status: 'ok' | 'infinitas' | 'impossivel' | 'invalida';
  error?: string;
}

function fmt(n: number): string {
  return n.toLocaleString('pt-BR', { maximumFractionDigits: 4 });
}

function sideText(x: number, k: number): string {
  const parts: string[] = [];
  if (x !== 0) {
    if (x === 1) parts.push('x');
    else if (x === -1) parts.push('−x');
    else parts.push(`${fmt(x)}x`);
  }
  if (k !== 0 || parts.length === 0) {
    if (parts.length === 0) parts.push(fmt(k));
    else parts.push(`${k >= 0 ? '+' : '−'} ${fmt(Math.abs(k))}`);
  }
  return parts.join(' ');
}

function solveFrom(a: number, b: number, c: number, d: number): Solution {
  const steps: Step[] = [];
  let left: SideState = { x: a, k: b };
  let right: SideState = { x: c, k: d };

  // 1) remover o x do lado direito
  if (right.x !== 0) {
    const sub = right.x;
    const before = right.x;
    left = { x: left.x - sub, k: left.k };
    right = { x: 0, k: right.k };
    steps.push({ op: `${sub >= 0 ? '−' : '+'} ${fmt(Math.abs(sub))}x dos dois lados`, removed: { x: before, k: 0 }, left, right });
  }
  // 2) remover a constante do lado esquerdo
  if (left.k !== 0) {
    const sub = left.k;
    const before = left.k;
    left = { x: left.x, k: 0 };
    right = { x: 0, k: right.k - sub };
    steps.push({ op: `${sub >= 0 ? '−' : '+'} ${fmt(Math.abs(sub))} dos dois lados`, removed: { x: 0, k: before }, left, right });
  }
  // casos degenerados
  if (left.x === 0) {
    if (right.k === 0) return { steps, result: null, status: 'infinitas' };
    return { steps, result: null, status: 'impossivel' };
  }
  // 3) dividir pelo coeficiente de x
  if (left.x !== 1) {
    const div = left.x;
    left = { x: 1, k: 0 };
    right = { x: 0, k: right.k / div };
    steps.push({ op: `÷ ${fmt(div)} dos dois lados`, removed: { x: 0, k: 0 }, left, right });
  }
  return { steps, result: right.k, status: 'ok' };
}

/* ── Representação por objetos ──────────────────────────────────────────────── */

const OBJECTS: Record<string, { unit: string; box: string; label: string }> = {
  frutas:  { unit: '🍎', box: '📦', label: 'Frutas (x = caixa, 1 = maçã)' },
  pesinhos:{ unit: '⚪', box: '🟦', label: 'Pesinhos (x = bloco, 1 = peso)' },
  estrelas:{ unit: '⭐', box: '🎁', label: 'Estrelas (x = presente, 1 = estrela)' },
};

/** Só dá para desenhar objetos com inteiros positivos. */
function canUseObjects(a: number, b: number, c: number, d: number): boolean {
  return [a, b, c, d].every((n) => Number.isInteger(n) && n >= 0);
}

function objectsText(x: number, k: number, kind: string): string {
  const o = OBJECTS[kind];
  const xp = x > 0 ? o.box.repeat(Math.min(x, 12)) : '';
  const kp = k > 0 ? o.unit.repeat(Math.min(k, 20)) : '';
  const out = (xp + (xp && kp ? ' ' : '') + kp).trim();
  return out || '∅';
}

/* ── Balança SVG ────────────────────────────────────────────────────────────── */

interface BalanceStyle {
  fillA: string; fillB: string; border: string; thickness: number;
  textColor: string; fontFamily?: string;
}

function Balance({ left, right, removedText, mode, kind, style }: {
  left: SideState; right: SideState;
  removedText?: string;      // termo retirado, mostrado riscado
  mode: 'numero' | 'objeto';
  kind: string;
  style: BalanceStyle;
}) {
  const W = 440, H = 190, cx = W / 2;
  const beamY = 50, panY = 100, panW = 170;
  const ff = style.fontFamily ?? 'Inter, sans-serif';

  const render = (s: SideState) =>
    mode === 'objeto' ? objectsText(s.x, s.k, kind) : sideText(s.x, s.k);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block', maxWidth: '100%' }}>
      <rect x={cx - 36} y={H - 16} width={72} height={10} rx={3} fill={style.border} />
      <rect x={cx - 4} y={beamY} width={8} height={H - 16 - beamY} fill={style.border} />
      <rect x={cx - 180} y={beamY - 4} width={360} height={8} rx={4} fill={style.border} />
      <circle cx={cx} cy={beamY} r={7} fill={style.border} />
      <text x={cx} y={beamY - 18} textAnchor="middle" fontFamily={ff} fontSize={22} fontWeight={700} fill={style.textColor}>=</text>

      {([-1, 1] as const).map((sgn) => {
        const px = cx + sgn * 160;
        const fill = sgn === -1 ? style.fillA : style.fillB;
        const content = render(sgn === -1 ? left : right);
        return (
          <g key={sgn}>
            <line x1={cx + sgn * 160} y1={beamY} x2={px} y2={panY} stroke={style.border} strokeWidth={2} />
            {/* termo removido: riscado logo acima do prato */}
            {removedText && (
              <text x={px} y={panY - 10} textAnchor="middle" fontFamily={ff} fontSize={16} fontWeight={700}
                fill="#e03131" textDecoration="line-through" opacity={0.9}>
                {removedText}
              </text>
            )}
            {/* conteúdo DENTRO da concavidade do prato */}
            <foreignObject x={px - panW / 2} y={panY + 2} width={panW} height={30}>
              <div style={{
                width: panW, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
                textAlign: 'center', fontFamily: ff, fontSize: mode === 'objeto' ? 15 : 18, fontWeight: 700,
                color: style.textColor, overflow: 'hidden', lineHeight: 1, whiteSpace: 'normal', wordBreak: 'break-word',
              }}>{content}</div>
            </foreignObject>
            {/* prato desenhado por cima do fundo, deixando o texto visível dentro */}
            <path d={`M ${px - panW / 2} ${panY} Q ${px} ${panY + 36} ${px + panW / 2} ${panY}`}
              fill="none" stroke={style.border} strokeWidth={style.thickness} />
            <path d={`M ${px - panW / 2} ${panY} Q ${px} ${panY + 36} ${px + panW / 2} ${panY} Z`}
              fill={fill} fillOpacity={0.35} stroke="none" />
          </g>
        );
      })}
    </svg>
  );
}

/* ── Página ─────────────────────────────────────────────────────────────────── */

function resolveBg(style: ReturnType<typeof useCaptureStyle>['style']): string {
  switch (style.background) {
    case 'transparent': return 'transparent';
    case 'custom':      return style.customColor;
    default:            return '#ffffff';
  }
}

const EXAMPLES = ['2x+3=11', '3x+5=2x-1', '\\frac{x}{2}+1=4', '2(x-3)=x+4'];

export function EquacoesPage() {
  const [latex, setLatex] = useState('2x+3=11');
  const [useObjects, setUseObjects] = useState(false);
  const [objKind, setObjKind] = useState('frutas');
  const captureRef = useRef<HTMLDivElement>(null);
  const mathRef = useRef<MathFieldHandle | null>(null);
  const { style, update, reset, computed } = useCaptureStyle({
    background: 'white', fillColor: '#bfe0ff', fillColor2: '#d9c9ff', borderColor: '#1a2032', borderWidth: 2,
  });

  const parsed = parseEquation(latex);
  const sol = parsed.ok
    ? solveFrom(parsed.a, parsed.b, parsed.c, parsed.d)
    : { steps: [], result: null, status: 'invalida' as const, error: parsed.error };

  const objectsAllowed = parsed.ok && canUseObjects(parsed.a, parsed.b, parsed.c, parsed.d);
  const mode: 'numero' | 'objeto' = useObjects && objectsAllowed ? 'objeto' : 'numero';

  const balanceStyle: BalanceStyle = {
    fillA: computed.fill, fillB: computed.fill2, border: computed.border,
    thickness: computed.borderWidth, textColor: computed.textColor, fontFamily: computed.fontFamily,
  };

  const cardStyle: React.CSSProperties = {
    background: resolveBg(style), color: computed.textColor,
    fontFamily: computed.fontFamily ?? "'Inter', sans-serif",
    fontSize: `${computed.fontScale}em`,
    border: computed.borderWidth > 0 ? `${computed.borderWidth}px solid ${computed.border}` : undefined,
    borderRadius: 10, padding: '1.25rem',
  };

  const exportOptions = { background: style.background, customColor: style.customColor, scale: style.scale };

  const insert = (latexFrag: string) => mathRef.current?.insert(latexFrag);

  const toolBtn = (label: React.ReactNode, frag: string, title: string) => (
    <button key={title} title={title} onClick={() => insert(frag)} style={{
      minWidth: 40, height: 38, padding: '0 0.6rem', borderRadius: 'var(--radius-sm)',
      background: 'var(--bg-3)', border: '1px solid var(--border)', color: 'var(--text)',
      cursor: 'pointer', fontSize: '1rem',
    }}>{label}</button>
  );

  return (
    <div className="tool-layout" style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden' }}>
      <main style={{ flex: 1, minWidth: 0, padding: '2rem 2.5rem', overflowY: 'auto' }}>
        <h2 style={{ marginBottom: '0.4rem' }}>⚖️ Equações — Balança</h2>
        <p style={{ marginBottom: '1.5rem', color: 'var(--text-3)', fontSize: '0.9rem' }}>
          Digite a equação e veja a resolução passo a passo na balança, com a operação inversa aplicada aos dois lados.
        </p>

        {/* Editor + botões */}
        <div className="card" style={{ marginBottom: '1rem' }}>
          <MathField value={latex} onChange={setLatex} mathRef={(h) => { mathRef.current = h; }} />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.6rem' }}>
            {toolBtn('x', 'x', 'Incógnita x')}
            {toolBtn('=', '=', 'Igual')}
            {toolBtn(<>a&frasl;b</>, '\\frac{\\placeholder{}}{\\placeholder{}}', 'Fração')}
            {toolBtn(<>x²</>, '^{2}', 'Potência (expoente)')}
            {toolBtn('√', '\\sqrt{\\placeholder{}}', 'Raiz quadrada')}
            {toolBtn('( )', '(\\placeholder{})', 'Parênteses')}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.5rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-3)' }}>Exemplos:</span>
            {EXAMPLES.map((ex) => (
              <button key={ex} onClick={() => setLatex(ex)} style={{
                padding: '0.25rem 0.6rem', borderRadius: 20, fontSize: '0.78rem',
                background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-2)', cursor: 'pointer',
              }}>{ex.replace(/\\frac\{(.+?)\}\{(.+?)\}/g, '$1/$2')}</button>
            ))}
          </div>
        </div>

        {/* Modo objetos */}
        <div className="card" style={{ marginBottom: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', color: 'var(--text-2)', cursor: objectsAllowed ? 'pointer' : 'not-allowed', opacity: objectsAllowed ? 1 : 0.5 }}>
            <input type="checkbox" checked={useObjects} disabled={!objectsAllowed} onChange={(e) => setUseObjects(e.target.checked)} />
            Representar com objetos
          </label>
          {useObjects && objectsAllowed && (
            <select value={objKind} onChange={(e) => setObjKind(e.target.value)} style={{ fontSize: '0.85rem' }}>
              {Object.entries(OBJECTS).map(([k, o]) => <option key={k} value={k}>{o.label}</option>)}
            </select>
          )}
          {!objectsAllowed && (
            <span style={{ fontSize: '0.78rem', color: 'var(--text-3)' }}>
              Objetos disponíveis apenas com números inteiros positivos.
            </span>
          )}
        </div>

        {/* Imagem exportável */}
        <div ref={captureRef} style={cardStyle}>
          {!parsed.ok ? (
            <div style={{ color: '#b45309', fontSize: '0.95rem', textAlign: 'center', padding: '1rem' }}>
              {sol.error}
            </div>
          ) : (
            <>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4f8ef7', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem', fontFamily: "'Inter', sans-serif" }}>
                {sideText(parsed.a, parsed.b)} = {sideText(parsed.c, parsed.d)}
              </div>

              {/* Estado inicial */}
              <Balance left={{ x: parsed.a, k: parsed.b }} right={{ x: parsed.c, k: parsed.d }} mode={mode} kind={objKind} style={balanceStyle} />

              {/* Passos: cada um mostra o que foi removido (riscado) e o novo estado */}
              {sol.steps.map((st, i) => {
                const removedText = st.removed.x !== 0 ? `${fmt(Math.abs(st.removed.x))}x` : st.removed.k !== 0 ? fmt(Math.abs(st.removed.k)) : undefined;
                return (
                  <div key={i} style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.75rem', marginTop: '0.75rem' }}>
                    <div style={{ fontSize: '0.82rem', color: '#4f8ef7', fontWeight: 700, marginBottom: 4, fontFamily: "'Inter', sans-serif" }}>
                      Passo {i + 1}: {st.op}
                    </div>
                    <Balance left={st.left} right={st.right} removedText={removedText} mode={mode} kind={objKind} style={balanceStyle} />
                  </div>
                );
              })}

              <div style={{ marginTop: '0.9rem', textAlign: 'center', fontSize: '1.15rem', fontWeight: 700, color: '#b45309', fontFamily: "'JetBrains Mono', monospace" }}>
                {sol.status === 'ok' && `x = ${fmt(sol.result!)}`}
                {sol.status === 'infinitas' && 'Infinitas soluções (0 = 0)'}
                {sol.status === 'impossivel' && 'Sem solução'}
              </div>
            </>
          )}
        </div>

        <div style={{ marginTop: '0.75rem' }}>
          <ExportBar captureRef={captureRef} filename="equacao-balanca" options={exportOptions} />
        </div>
      </main>

      <StylePanel style={style} update={update} reset={reset} showLabels={false} />
    </div>
  );
}
