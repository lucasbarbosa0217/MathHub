import { useState, useCallback, useRef, createContext, useContext } from 'react';
import {
  generatePermutations,
  generateCombinations,
  generateArrangements,
  generateDistributions,
  generateSubsets,
  combination,
  permutationWithRepetition,
} from '../math/combinatorics';
import { KatexRenderer } from '../components/Formula/KatexRenderer';
import { SlotModel, PascalTriangle } from './CombinatoricsModels';
import { ExportBar } from '../lib/ExportBar';
import { StylePanel } from '../lib/StylePanel';
import { useCaptureStyle, type CaptureStyleComputed } from '../lib/useCaptureStyle';
import type { ExportOptions } from '../lib/export';
import { downloadPng, copyPng as copyPngLib } from '../lib/export';

export type Tool =
  | 'permutacao'
  | 'combinacao'
  | 'barras'
  | 'arvore'
  | 'subconjuntos';

const DEFAULT_ELEMENTS = ['A', 'B', 'C'];

/**
 * Estilo de captura compartilhado por todas as ferramentas do Laboratório,
 * fornecido pela página e consumido por cada ferramenta via contexto.
 */
interface LabStyle {
  computed: CaptureStyleComputed;
  exportOptions: ExportOptions;
  /** Cor de fundo aplicada ao cartão de captura. */
  cardBackground: string;
}

const LabStyleContext = createContext<LabStyle>({
  computed: {
    fill: '', fill2: '', emptyFill: '', border: 'rgba(79,142,247,1)',
    borderWidth: 2, fontScale: 1, textColor: '#1a2032', fontFamily: undefined, hideLabels: false,
  },
  exportOptions: { background: 'white', scale: 2 },
  cardBackground: '#ffffff',
});

const useLabStyle = () => useContext(LabStyleContext);

/**
 * Texto editável in-place. Qualquer texto da imagem gerada pode ser clicado
 * e reescrito pelo professor; a edição aparece no PNG exportado.
 */
function Editable({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <span
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      style={{ outline: 'none', cursor: 'text', ...style }}
    >
      {children}
    </span>
  );
}

/**
 * Região editável que envolve o conteúdo gerado (grades, tabelas). Torna todo
 * o texto interno editável de uma vez, sem precisar de um input por célula.
 */
function EditableArea({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      style={{ outline: 'none', ...style }}
    >
      {children}
    </div>
  );
}

function ElementSelector({
  elements, onChange, maxCount = 8,
}: { elements: string[]; onChange: (els: string[]) => void; maxCount?: number }) {
  const presets = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
        {elements.map((el, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: '0.3rem',
            background: 'var(--accent-soft)', border: '1px solid rgba(79,142,247,0.3)',
            borderRadius: 8, padding: '0.25rem 0.5rem',
          }}>
            <span style={{ fontWeight: 600, fontFamily: 'JetBrains Mono', color: 'var(--accent)', minWidth: 16 }}>{el}</span>
            <button onClick={() => onChange(elements.filter((_, j) => j !== i))}
              style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', padding: 0, lineHeight: 1, fontSize: '0.9rem' }}
              aria-label={`Remover ${el}`}>×</button>
          </div>
        ))}
        {elements.length < maxCount && (
          <button onClick={() => { const next = presets.find((p) => !elements.includes(p)); if (next) onChange([...elements, next]); }}
            style={{ background: 'var(--bg-3)', border: '1px dashed var(--border)', borderRadius: 8, padding: '0.25rem 0.65rem', color: 'var(--text-3)', cursor: 'pointer', fontSize: '0.85rem' }}>
            + Adicionar
          </button>
        )}
      </div>
      <div style={{ fontSize: '0.78rem', color: 'var(--text-3)' }}>
        {elements.length} elemento{elements.length !== 1 ? 's' : ''} · clique no × para remover
      </div>
    </div>
  );
}

/* Cartão de captura. Fundo e fonte vêm do painel de personalização. */
function CaptureCard({ innerRef, title, subtitle, children }: {
  innerRef: React.RefObject<HTMLDivElement | null>;
  title: string; subtitle?: string; children: React.ReactNode;
}) {
  const { computed, cardBackground } = useLabStyle();
  return (
    <div ref={innerRef} style={{
      background: cardBackground,
      color: computed.textColor,
      borderRadius: 10, padding: '1.25rem',
      border: `${computed.borderWidth}px solid ${computed.border}`,
      fontSize: `${computed.fontScale}em`,
      fontFamily: computed.fontFamily ?? 'Inter, sans-serif',
    }}>
      <div style={{ marginBottom: 12 }}>
        <Editable style={{ display: 'block', fontWeight: 700, fontSize: '1em', color: computed.textColor }}>{title}</Editable>
        {subtitle && <Editable style={{ display: 'block', fontSize: '0.8em', opacity: 0.65, marginTop: 2 }}>{subtitle}</Editable>}
      </div>
      {children}
    </div>
  );
}

/** ExportBar que puxa as opções de exportação do contexto do Laboratório. */
function ToolExportBar({ captureRef, filename }: { captureRef: React.RefObject<HTMLDivElement | null>; filename: string }) {
  const { exportOptions } = useLabStyle();
  return <ExportBar captureRef={captureRef} filename={filename} options={exportOptions} />;
}

/** Fórmula com a fonte padrão do KaTeX (não acompanha o painel de texto). */
function Formula({ formula, display }: { formula: string; display?: boolean }) {
  return <KatexRenderer formula={formula} display={display} />;
}

/** Monta o estilo dos modelos visuais a partir do painel. */
function useModelStyle() {
  const { computed } = useLabStyle();
  return {
    fill: 'rgba(79,142,247,0.9)',
    empty: '#e2e8f0',
    border: computed.border,
    thickness: computed.borderWidth,
    textColor: computed.textColor,
    showLabels: !computed.hideLabels,
    fontFamily: computed.fontFamily,
  };
}

// ─── PERMUTATION ────────────────────────────────────────────────────────────

function PermutacaoTool() {
  const [elements, setElements] = useState(DEFAULT_ELEMENTS);
  const captureRef = useRef<HTMLDivElement>(null);
  const modelStyle = useModelStyle();

  let perms: string[][] = [];
  let error: string | null = null;
  try { perms = generatePermutations(elements); } catch (e) { error = (e as Error).message; }

  const counts = elements.reduce<Record<string, number>>((acc, el) => { acc[el] = (acc[el] || 0) + 1; return acc; }, {});
  const hasRepeat = Object.values(counts).some((c) => c > 1);
  const total = hasRepeat
    ? permutationWithRepetition(Object.values(counts))
    : elements.length <= 20 ? [...Array(elements.length)].reduce((a, _, i) => a * (i + 1), 1) : 0;
  const denomExpr = Object.entries(counts).filter(([, c]) => c > 1).map(([el, c]) => `${c}! (${el})`).join(' × ');

  return (
    <div>
      <div style={{ marginBottom: '1.25rem' }}>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: '0.5rem' }}>
          Conjunto de elementos (máx. 7 para listar):
        </label>
        <ElementSelector elements={elements} onChange={setElements} maxCount={7} />
      </div>

      <div className="formula-box" style={{ marginBottom: '1rem' }}>
        {hasRepeat
          ? <Formula formula={`P = \\dfrac{${elements.length}!}{${Object.entries(counts).filter(([,c])=>c>1).map(([,c])=>`${c}!`).join(' \\cdot ')}} = ${total}`} display />
          : <Formula formula={`P_{${elements.length}} = ${elements.length}! = ${total}`} display />}
      </div>

      {hasRepeat && (
        <div style={{ background: 'var(--warning-soft)', border: '1px solid rgba(245,166,35,0.3)', borderRadius: 'var(--radius-sm)', padding: '0.75rem 1rem', marginBottom: '1rem', fontSize: '0.9rem' }}>
          ⚠️ Há elementos repetidos. Dividimos por <strong>{denomExpr}</strong> para eliminar duplicatas.
        </div>
      )}

      {error ? (
        <div style={{ color: 'var(--error)', fontSize: '0.9rem', padding: '1rem', background: 'var(--error-soft)', borderRadius: 'var(--radius-sm)' }}>
          {error} — reduza o número de elementos para listar todas as permutações.
        </div>
      ) : (
        <>
          <ToolExportBar captureRef={captureRef} filename="permutacoes" />
          <CaptureCard innerRef={captureRef}
            title={`Permutações de {${elements.join(', ')}}`}
            subtitle={`${perms.length} resultado${perms.length !== 1 ? 's' : ''}`}>
            {!hasRepeat && (
              <div style={{ marginBottom: '1rem' }}>
                <SlotModel
                  choices={elements.map((_, i) => elements.length - i)}
                  label={`${elements.map((_, i) => elements.length - i).join(' × ')} = ${total}`}
                  style={modelStyle}
                />
              </div>
            )}
            <EditableArea style={{
              display: 'grid',
              gridTemplateColumns: `repeat(auto-fill, minmax(${Math.max(60, elements.length * 18)}px, 1fr))`,
              gap: '0.4rem',
            }}>
              {perms.map((perm, i) => (
                <div key={i} style={{ background: '#f8faff', border: '1px solid #e2e8f0', borderRadius: 6, padding: '0.3rem 0.5rem', textAlign: 'center', fontFamily: 'inherit', fontSize: 13, color: 'inherit', letterSpacing: '0.06em' }}>
                  {perm.join('')}
                </div>
              ))}
            </EditableArea>
          </CaptureCard>
        </>
      )}
    </div>
  );
}

// ─── COMBINATION / ARRANGEMENT ────────────────────────────────────────────

function CombinacaoTool() {
  const [elements, setElements] = useState(['A', 'B', 'C', 'D', 'E']);
  const [k, setK] = useState(2);
  const [mode, setMode] = useState<'combinacao' | 'arranjo'>('combinacao');
  const captureRef = useRef<HTMLDivElement>(null);
  const modelStyle = useModelStyle();

  let results: string[][] = [];
  let error: string | null = null;
  try {
    results = mode === 'combinacao' ? generateCombinations(elements, k) : generateArrangements(elements, k);
  } catch (e) { error = (e as Error).message; }

  const n = elements.length;
  const combCount = combination(n, k);
  const arrCount = results.length;

  return (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: '0.5rem' }}>Conjunto:</label>
        <ElementSelector elements={elements} onChange={setElements} maxCount={8} />
      </div>

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <div>
          <label style={{ fontSize: '0.85rem', color: 'var(--text-2)', display: 'block', marginBottom: 4 }}>Elementos por grupo (p):</label>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            {Array.from({ length: Math.min(elements.length, 6) }, (_, i) => i + 1).map((v) => (
              <button key={v} onClick={() => setK(v)} style={{
                width: 32, height: 32, borderRadius: 6,
                background: k === v ? 'var(--accent)' : 'var(--bg-3)',
                color: k === v ? 'white' : 'var(--text-2)',
                border: k === v ? 'none' : '1px solid var(--border)',
                cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem',
              }}>{v}</button>
            ))}
          </div>
        </div>
        <div>
          <label style={{ fontSize: '0.85rem', color: 'var(--text-2)', display: 'block', marginBottom: 4 }}>Modo:</label>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            {(['combinacao', 'arranjo'] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)} style={{
                padding: '0.3rem 0.75rem', borderRadius: 6,
                background: mode === m ? 'var(--accent)' : 'var(--bg-3)',
                color: mode === m ? 'white' : 'var(--text-2)',
                border: mode === m ? 'none' : '1px solid var(--border)',
                cursor: 'pointer', fontSize: '0.85rem',
              }}>{m === 'combinacao' ? 'Combinação' : 'Arranjo'}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="formula-box" style={{ marginBottom: '1rem' }}>
        {mode === 'combinacao'
          ? <Formula formula={`C_{${n},${k}} = \\dfrac{${n}!}{${k}! \\cdot ${n-k}!} = ${combCount}`} display />
          : <Formula formula={`A_{${n},${k}} = \\dfrac{${n}!}{(${n}-${k})!} = ${arrCount}`} display />}
      </div>

      {mode === 'arranjo' && k === elements.length - 1 && combCount > 0 && (
        <div style={{ background: 'var(--accent-2-soft)', border: '1px solid rgba(124,94,248,0.2)', borderRadius: 'var(--radius-sm)', padding: '0.75rem', marginBottom: '1rem', fontSize: '0.88rem' }}>
          <strong style={{ color: 'var(--accent-2)' }}>Observe:</strong> <Formula formula={`A_{${n},${k}} = C_{${n},${k}} \\times ${k}! = ${combCount} \\times ${[...Array(k)].reduce((a,_,i)=>a*(i+1),1)} = ${arrCount}`} />.
          O arranjo conta mais porque a ordem importa.
        </div>
      )}

      {error ? (
        <div style={{ color: 'var(--error)', fontSize: '0.9rem', padding: '1rem', background: 'var(--error-soft)', borderRadius: 'var(--radius-sm)' }}>{error}</div>
      ) : (
        <>
          <ToolExportBar captureRef={captureRef} filename={mode === 'combinacao' ? 'combinacoes' : 'arranjos'} />
          <CaptureCard innerRef={captureRef}
            title={mode === 'combinacao' ? `Combinações C(${n},${k})` : `Arranjos A(${n},${k})`}
            subtitle={`de {${elements.join(', ')}} · ${results.length} resultado${results.length !== 1 ? 's' : ''}`}>
            <div style={{ marginBottom: '1rem', display: 'flex', flexWrap: 'wrap', gap: '1.5rem', justifyContent: 'center' }}>
              {mode === 'arranjo' && (
                <SlotModel
                  choices={Array.from({ length: k }, (_, i) => n - i)}
                  label={`${Array.from({ length: k }, (_, i) => n - i).join(' × ')} = ${arrCount}`}
                  style={modelStyle}
                />
              )}
              <PascalTriangle
                n={n}
                highlightK={k}
                label={`C(${n},${k}) = ${combCount} no Triângulo de Pascal`}
                style={modelStyle}
              />
            </div>
            <EditableArea style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: '0.4rem' }}>
              {results.map((group, i) => (
                <div key={i} style={{ background: '#f8faff', border: '1px solid #e2e8f0', borderRadius: 6, padding: '0.3rem 0.5rem', textAlign: 'center', fontFamily: 'inherit', fontSize: 13, color: 'inherit' }}>
                  {'{' + group.join(', ') + '}'}
                </div>
              ))}
            </EditableArea>
          </CaptureCard>
        </>
      )}
    </div>
  );
}

// ─── BARS & STARS ─────────────────────────────────────────────────────────

function BarrasTool() {
  const [stars, setStars] = useState(5);
  const [bins, setBins] = useState(3);
  const [allDists, setAllDists] = useState<number[][] | null>(null);
  const captureRef = useRef<HTMLDivElement>(null);
  const total = combination(stars + bins - 1, stars);

  const handleGenerate = useCallback(() => {
    try { setAllDists(generateDistributions(stars, bins)); }
    catch (e) { alert((e as Error).message); }
  }, [stars, bins]);

  const renderDistribution = (dist: number[]) => {
    const parts: string[] = [];
    for (let i = 0; i < dist.length; i++) { if (i > 0) parts.push('|'); parts.push('●'.repeat(dist[i]) || '·'); }
    return parts.join(' ');
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: '2rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <div>
          <label style={{ fontSize: '0.85rem', color: 'var(--text-2)', display: 'block', marginBottom: 6 }}>Objetos idênticos:</label>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            {[2,3,4,5,6,7,8].map((v) => (
              <button key={v} onClick={() => setStars(v)} style={{ width: 32, height: 32, borderRadius: 6, background: stars === v ? 'var(--accent)' : 'var(--bg-3)', color: stars === v ? 'white' : 'var(--text-2)', border: stars === v ? 'none' : '1px solid var(--border)', cursor: 'pointer', fontWeight: 600 }}>{v}</button>
            ))}
          </div>
        </div>
        <div>
          <label style={{ fontSize: '0.85rem', color: 'var(--text-2)', display: 'block', marginBottom: 6 }}>Categorias:</label>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            {[2,3,4,5].map((v) => (
              <button key={v} onClick={() => setBins(v)} style={{ width: 32, height: 32, borderRadius: 6, background: bins === v ? 'var(--accent-2)' : 'var(--bg-3)', color: bins === v ? 'white' : 'var(--text-2)', border: bins === v ? 'none' : '1px solid var(--border)', cursor: 'pointer', fontWeight: 600 }}>{v}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="formula-box" style={{ marginBottom: '1rem' }}>
        <Formula formula={`CR_{${bins},${stars}} = C_{${bins}+${stars}-1,\\,${stars}} = C_{${bins+stars-1},${stars}} = ${total}`} display />
      </div>

      <div style={{ background: 'var(--bg-3)', borderRadius: 'var(--radius-sm)', padding: '1rem', marginBottom: '1rem', fontSize: '0.9rem', color: 'var(--text-2)' }}>
        <strong style={{ color: 'var(--text)' }}>Ideia:</strong> {stars} objetos (●) separados por {bins-1} barras (|). São {stars}+{bins-1}={stars+bins-1} posições, escolhendo {stars} para os objetos.
      </div>

      <button className="btn btn-primary" onClick={handleGenerate} style={{ marginBottom: '1rem' }}>
        Gerar as {total} distribuições
      </button>

      {allDists && (
        <>
          <ToolExportBar captureRef={captureRef} filename="distribuicoes" />
          <CaptureCard innerRef={captureRef}
            title={`Distribuições de ${stars} objetos em ${bins} grupos`}
            subtitle={`${allDists.length} distribuições · combinação com repetição`}>
            <EditableArea style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.4rem' }}>
              {allDists.map((dist, i) => (
                <div key={i} style={{ background: '#f8faff', border: '1px solid #e2e8f0', borderRadius: 6, padding: '0.4rem 0.5rem', fontFamily: 'inherit', fontSize: 13, color: 'inherit', textAlign: 'center' }}>
                  {renderDistribution(dist)}
                </div>
              ))}
            </EditableArea>
          </CaptureCard>
        </>
      )}
    </div>
  );
}

// ─── SUBSETS ──────────────────────────────────────────────────────────────

function SubconjuntosTool() {
  const [elements, setElements] = useState(['A', 'B', 'C', 'D']);
  const [filterK, setFilterK] = useState<number | null>(null);
  const captureRef = useRef<HTMLDivElement>(null);
  const modelStyle = useModelStyle();

  let subsets: string[][] = [];
  let error: string | null = null;
  try { subsets = generateSubsets(elements); } catch (e) { error = (e as Error).message; }

  const filtered = filterK !== null ? subsets.filter((s) => s.length === filterK) : subsets;

  return (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: '0.5rem' }}>Conjunto base:</label>
        <ElementSelector elements={elements} onChange={setElements} maxCount={10} />
      </div>

      <div className="formula-box" style={{ marginBottom: '1rem' }}>
        <Formula formula={`2^{${elements.length}} = ${Math.pow(2, elements.length)} \\text{ subconjuntos}`} display />
      </div>

      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        <button onClick={() => setFilterK(null)} style={{ padding: '0.3rem 0.7rem', borderRadius: 6, fontSize: '0.82rem', background: filterK === null ? 'var(--accent)' : 'var(--bg-3)', color: filterK === null ? 'white' : 'var(--text-2)', border: filterK === null ? 'none' : '1px solid var(--border)', cursor: 'pointer' }}>
          Todos ({Math.pow(2, elements.length)})
        </button>
        {Array.from({ length: elements.length + 1 }, (_, kk) => (
          <button key={kk} onClick={() => setFilterK(kk)} style={{ padding: '0.3rem 0.7rem', borderRadius: 6, fontSize: '0.82rem', background: filterK === kk ? 'var(--accent)' : 'var(--bg-3)', color: filterK === kk ? 'white' : 'var(--text-2)', border: filterK === kk ? 'none' : '1px solid var(--border)', cursor: 'pointer' }}>
            <KatexRenderer formula={`|S|=${kk}`} /> ({combination(elements.length, kk)})
          </button>
        ))}
      </div>

      {error ? (
        <div style={{ color: 'var(--error)', fontSize: '0.9rem' }}>{error}</div>
      ) : (
        <>
          <ToolExportBar captureRef={captureRef} filename="subconjuntos" />
          <CaptureCard innerRef={captureRef}
            title={`Subconjuntos de {${elements.join(', ')}}`}
            subtitle={`${filtered.length} ${filterK !== null ? `de tamanho ${filterK}` : 'no total (2^' + elements.length + ')'}`}>
            <div style={{ marginBottom: '1rem' }}>
              <PascalTriangle
                n={elements.length}
                highlightK={filterK}
                highlightRow={filterK === null}
                label={filterK !== null
                  ? `C(${elements.length},${filterK}) = ${combination(elements.length, filterK)} subconjuntos de tamanho ${filterK}`
                  : `Soma da linha ${elements.length} = 2^${elements.length} = ${Math.pow(2, elements.length)} subconjuntos`}
                style={modelStyle}
              />
            </div>
            <EditableArea style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.35rem' }}>
              {filtered.map((s, i) => (
                <div key={i} style={{ background: '#f8faff', border: '1px solid #e2e8f0', borderRadius: 6, padding: '0.3rem 0.5rem', textAlign: 'center', fontFamily: 'inherit', fontSize: 13, color: s.length === 0 ? '#9ba8bf' : 'inherit' }}>
                  {s.length === 0 ? '∅' : '{' + s.join(', ') + '}'}
                </div>
              ))}
            </EditableArea>
          </CaptureCard>
        </>
      )}
    </div>
  );
}

// ─── DECISION TREE (SVG exportável) ────────────────────────────────────────

interface Stage { label: string; options: string[] }

interface TreeStyle {
  textColor: string;
  fontFamily: string;
  fontScale: number;
  background: string;
  /** Texto do nó raiz (editável). */
  rootLabel: string;
  /** Prefixo do rodapé de total (editável). */
  totalLabel: string;
}

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

function buildSvgTree(stages: Stage[], ts: TreeStyle): string {
  if (stages.length === 0 || stages.some(s => s.options.length === 0)) return '';
  const PADDING = 40, COL_WIDTH = 160, NODE_H = 36, NODE_W = 100, NODE_R = 6;
  const LABEL_FONT = Math.round(13 * ts.fontScale);
  const { textColor, fontFamily } = ts;
  const leafCount = stages.reduce((acc, s) => acc * s.options.length, 1);
  const ROW_HEIGHT = Math.max(44, Math.min(72, Math.floor(560 / leafCount)));

  function buildPaths(idx: number, path: string[]): string[][] {
    if (idx >= stages.length) return [path];
    const r: string[][] = [];
    for (const opt of stages[idx].options) r.push(...buildPaths(idx + 1, [...path, opt]));
    return r;
  }
  const allPaths = buildPaths(0, []);
  const totalHeight = leafCount * ROW_HEIGHT;
  const leafYs = allPaths.map((_, i) => PADDING + ROW_HEIGHT / 2 + i * ROW_HEIGHT);

  const depthNodes: Map<string, { y: number[]; label: string; parentKey: string }>[] = [];
  for (let d = 1; d <= stages.length; d++) {
    const map = new Map<string, { y: number[]; label: string; parentKey: string }>();
    allPaths.forEach((path, li) => {
      const key = path.slice(0, d).join('|');
      const parentKey = path.slice(0, d - 1).join('|');
      if (!map.has(key)) map.set(key, { y: [], label: path[d - 1], parentKey });
      map.get(key)!.y.push(leafYs[li]);
    });
    depthNodes.push(map);
  }
  const centerY = (ys: number[]) => ys.reduce((a, b) => a + b, 0) / ys.length;
  const svgWidth = PADDING * 2 + COL_WIDTH * stages.length + NODE_W;
  const svgHeight = totalHeight + PADDING * 2;
  const xForDepth = (d: number) => PADDING + d * COL_WIDTH;
  const lines: string[] = [], rects: string[] = [], texts: string[] = [];

  const rootY = totalHeight / 2 + PADDING, rootX = xForDepth(0);
  rects.push(`<rect x="${rootX}" y="${rootY - NODE_H/2}" width="${NODE_W}" height="${NODE_H}" rx="${NODE_R}" fill="#e8f0fe" stroke="#4f8ef7" stroke-width="1.5"/>`);
  texts.push(`<text x="${rootX+NODE_W/2}" y="${rootY+1}" text-anchor="middle" dominant-baseline="middle" font-family="${fontFamily}" font-size="${LABEL_FONT}" font-weight="600" fill="${textColor}">${escapeXml(ts.rootLabel)}</text>`);

  for (let d = 1; d <= stages.length; d++) {
    const map = depthNodes[d - 1];
    texts.push(`<text x="${xForDepth(d)+NODE_W/2}" y="${PADDING-12}" text-anchor="middle" font-family="${fontFamily}" font-size="${Math.round(11 * ts.fontScale)}" font-weight="600" fill="${textColor}" opacity="0.7">${escapeXml(stages[d-1].label || `Etapa ${d}`)}</text>`);
    for (const [, nodeData] of map.entries()) {
      const nx = xForDepth(d), ny = centerY(nodeData.y);
      let parentY = rootY;
      if (d > 1) { const p = depthNodes[d-2].get(nodeData.parentKey); if (p) parentY = centerY(p.y); }
      const x1 = xForDepth(d-1) + NODE_W, mx = (x1 + nx) / 2;
      lines.push(`<path d="M${x1},${parentY} C${mx},${parentY} ${mx},${ny} ${nx},${ny}" fill="none" stroke="#2a3347" stroke-width="1.5"/>`);
      const isLeaf = d === stages.length;
      rects.push(`<rect x="${nx}" y="${ny-NODE_H/2}" width="${NODE_W}" height="${NODE_H}" rx="${NODE_R}" fill="${isLeaf?'#f0fdf4':'#f8f9ff'}" stroke="${isLeaf?'#3ecf8e':'#4f8ef7'}" stroke-width="1.5"/>`);
      texts.push(`<text x="${nx+NODE_W/2}" y="${ny+1}" text-anchor="middle" dominant-baseline="middle" font-family="${fontFamily}" font-size="${LABEL_FONT}" font-weight="${isLeaf?700:500}" fill="${textColor}">${escapeXml(nodeData.label)}</text>`);
    }
  }
  texts.push(`<text x="${svgWidth/2}" y="${svgHeight-14}" text-anchor="middle" font-family="${fontFamily}" font-size="${Math.round(12 * ts.fontScale)}" fill="${textColor}" opacity="0.7">${escapeXml(ts.totalLabel)} ${stages.map(s=>s.options.length).join(' × ')} = ${leafCount}</text>`);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}" style="background:${ts.background}">\n${lines.join('\n')}\n${rects.join('\n')}\n${texts.join('\n')}\n</svg>`;
}

function ArvoreTool() {
  const [stages, setStages] = useState<Stage[]>([
    { label: 'Cor', options: ['Vermelho', 'Azul', 'Verde'] },
    { label: 'Tamanho', options: ['P', 'M', 'G'] },
  ]);
  const [rootLabel, setRootLabel] = useState('Início');
  const [totalLabel, setTotalLabel] = useState('Total de caminhos:');
  const svgRef = useRef<HTMLDivElement>(null);
  const { exportOptions, computed, cardBackground } = useLabStyle();

  const addStage = () => setStages(prev => [...prev, { label: `Etapa ${prev.length + 1}`, options: ['X', 'Y'] }]);
  const removeStage = (i: number) => setStages(prev => prev.filter((_, j) => j !== i));
  const updateLabel = (i: number, val: string) => setStages(prev => prev.map((s, j) => j === i ? { ...s, label: val } : s));
  const updateOptions = (i: number, raw: string) => {
    const opts = raw.split(',').map(s => s.trim()).filter(Boolean);
    setStages(prev => prev.map((s, j) => j === i ? { ...s, options: opts.length > 0 ? opts : ['?'] } : s));
  };

  const treeStyle: TreeStyle = {
    textColor: computed.textColor,
    fontFamily: computed.fontFamily ?? 'Inter,sans-serif',
    fontScale: computed.fontScale,
    background: cardBackground === 'transparent' ? 'transparent' : cardBackground,
    rootLabel,
    totalLabel,
  };

  const leafCount = stages.length > 0 ? stages.reduce((acc, s) => acc * Math.max(1, s.options.length), 1) : 0;
  const svgString = stages.length > 0 && stages.every(s => s.options.length > 0) && leafCount <= 512 ? buildSvgTree(stages, treeStyle) : '';

  const downloadSvg = () => {
    if (!svgString) return;
    const blob = new Blob([svgString], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'arvore-decisao.svg'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.75rem' }}>
          Etapas (cada ramo é uma escolha)
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '0.75rem' }}>
          {stages.map((stage, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '110px 1fr auto', gap: '0.5rem', alignItems: 'center' }}>
              <input value={stage.label} onChange={e => updateLabel(i, e.target.value)} placeholder={`Etapa ${i+1}`} style={{ fontSize: '0.85rem', padding: '0.4rem 0.6rem' }} />
              <input value={stage.options.join(', ')} onChange={e => updateOptions(i, e.target.value)} placeholder="Opções separadas por vírgula" style={{ fontSize: '0.85rem', padding: '0.4rem 0.6rem' }} />
              <button onClick={() => removeStage(i)} disabled={stages.length <= 1} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-3)', cursor: 'pointer', padding: '0.35rem 0.6rem', fontSize: '1rem', lineHeight: 1 }}>×</button>
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-3)', marginBottom: 3 }}>Texto do nó inicial</div>
            <input value={rootLabel} onChange={e => setRootLabel(e.target.value)} style={{ fontSize: '0.85rem', padding: '0.4rem 0.6rem', width: '100%' }} />
          </div>
          <div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-3)', marginBottom: 3 }}>Rótulo do total</div>
            <input value={totalLabel} onChange={e => setTotalLabel(e.target.value)} style={{ fontSize: '0.85rem', padding: '0.4rem 0.6rem', width: '100%' }} />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" style={{ fontSize: '0.82rem' }} onClick={addStage}>+ Etapa</button>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-3)' }}>
            <Formula formula={`${stages.map(s => s.options.length).join(' \\times ')} = ${leafCount}`} /> caminhos
          </span>
        </div>
      </div>

      {!svgString ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-3)', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
          {leafCount > 512 ? `⚠️ ${leafCount} caminhos — árvore muito grande. Reduza as etapas ou opções.` : 'Configure ao menos uma etapa com opções.'}
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" style={{ fontSize: '0.82rem', padding: '0.4rem 0.9rem' }} onClick={downloadSvg}>⬇ Baixar SVG</button>
            <button className="btn btn-secondary" style={{ fontSize: '0.82rem', padding: '0.4rem 0.9rem' }} onClick={() => downloadPng(svgRef.current, 'arvore-decisao', exportOptions)}>⬇ Baixar PNG</button>
            <button className="btn btn-secondary" style={{ fontSize: '0.82rem', padding: '0.4rem 0.9rem' }} onClick={() => copyPngLib(svgRef.current, exportOptions)}>📋 Copiar imagem</button>
          </div>
          <div ref={svgRef} style={{ background: cardBackground, borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'auto', maxHeight: 520, padding: 8 }}
            dangerouslySetInnerHTML={{ __html: svgString }} />
        </>
      )}
    </div>
  );
}

// ─── MAIN PAGE ──────────────────────────────────────────────────────────────

function resolveCardBackground(style: ReturnType<typeof useCaptureStyle>['style']): string {
  switch (style.background) {
    case 'transparent': return 'transparent';
    case 'custom':      return style.customColor;
    case 'white':
    default:            return '#ffffff';
  }
}

export const combToolMeta: Record<Tool, { label: string; icon: string; desc: string }> = {
  permutacao:   { label: 'Permutação',           icon: '🔀', desc: 'Todas as ordenações' },
  combinacao:   { label: 'Combinação / Arranjo', icon: '🎯', desc: 'Grupos com ou sem ordem' },
  arvore:       { label: 'Árvore de Decisão',    icon: '🌳', desc: 'Ramificações exportáveis (SVG/PNG)' },
  barras:       { label: 'Combinação completa',  icon: '⬛', desc: 'Estrelas e barras: distribuição com repetição' },
  subconjuntos: { label: 'Subconjuntos',         icon: '🔵', desc: 'Todos os subconjuntos' },
};

/** Container de uma ferramenta de imagem da Combinatória, com painel de estilo. */
export function LaboratorioPage({ activeTool }: { activeTool: Tool }) {
  const { style, update, reset, computed } = useCaptureStyle({ background: 'white', borderColor: '#4f8ef7' });

  const labStyle: LabStyle = {
    computed,
    exportOptions: { background: style.background, customColor: style.customColor, scale: style.scale },
    cardBackground: resolveCardBackground(style),
  };

  const meta = combToolMeta[activeTool];

  return (
    <div className="tool-layout" style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden' }}>
      <main style={{ flex: 1, minWidth: 0, padding: '2rem 2.5rem', overflowY: 'auto' }}>
        <LabStyleContext.Provider value={labStyle}>
          <div key={activeTool} className="animate-fade" style={{ maxWidth: 820 }}>
            <h2 style={{ marginBottom: '0.4rem' }}>{meta.icon} {meta.label}</h2>
            <p style={{ marginBottom: '1.5rem', color: 'var(--text-3)', fontSize: '0.9rem' }}>{meta.desc}</p>
            <div className="card">
              {activeTool === 'permutacao'   && <PermutacaoTool />}
              {activeTool === 'combinacao'   && <CombinacaoTool />}
              {activeTool === 'arvore'       && <ArvoreTool />}
              {activeTool === 'barras'       && <BarrasTool />}
              {activeTool === 'subconjuntos' && <SubconjuntosTool />}
            </div>
          </div>
        </LabStyleContext.Provider>
      </main>

      <StylePanel style={style} update={update} reset={reset} showFill={false} showLabels={false} />
    </div>
  );
}
