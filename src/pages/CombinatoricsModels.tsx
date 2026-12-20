/**
 * Representações visuais da Análise Combinatória.
 *
 * Modelo de posições (slots): uma caixa por posição a preencher, cada uma
 * mostrando quantas escolhas existem; o produto das caixas é a contagem.
 * Usado em permutação e arranjo.
 *
 * Triângulo de Pascal: C(n, k) é a entrada na linha n, posição k. A soma de
 * uma linha é 2ⁿ, o total de subconjuntos. Usado em combinação e subconjuntos.
 *
 * Referências didáticas (conteúdo reformulado para conformidade de licença):
 * - Modelo de posições: newcastle.edu.au, instructure.com (MTSD)
 * - Triângulo de Pascal: countingmethods.com, learnmathclass.com
 */

interface ModelStyle {
  fill: string;
  empty: string;
  border: string;
  thickness: number;
  textColor: string;
  showLabels: boolean;
  fontFamily?: string;
}

/* ── Modelo de posições (slots) ────────────────────────────────────────────── */

export function SlotModel({
  choices, label, style,
}: {
  /** Escolhas disponíveis em cada posição, da esquerda para a direita. */
  choices: number[];
  /** Legenda abaixo (ex.: "7 × 6 × 5 = 210"). */
  label: string;
  style: ModelStyle;
}) {
  const box = 56, gap = 34, pad = 12;
  const W = pad * 2 + choices.length * box + (choices.length - 1) * gap;
  const H = pad * 2 + box + 24;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block' }}>
        {choices.map((c, i) => {
          const x = pad + i * (box + gap);
          const y = pad;
          return (
            <g key={i}>
              <rect x={x} y={y} width={box} height={box} rx={8}
                fill={style.fill} fillOpacity={0.25}
                stroke={style.border} strokeWidth={style.thickness} />
              <text x={x + box / 2} y={y + box / 2} textAnchor="middle" dominantBaseline="middle"
                fontFamily={style.fontFamily ?? 'Inter, sans-serif'} fontSize={22} fontWeight={700}
                fill={style.textColor}>{c}</text>
              {i < choices.length - 1 && (
                <text x={x + box + gap / 2} y={y + box / 2} textAnchor="middle" dominantBaseline="middle"
                  fontFamily={style.fontFamily ?? 'Inter, sans-serif'} fontSize={20} fill={style.textColor}>×</text>
              )}
              <text x={x + box / 2} y={y + box + 16} textAnchor="middle"
                fontFamily={style.fontFamily ?? 'Inter, sans-serif'} fontSize={11} fill={style.textColor} opacity={0.6}>
                {i + 1}ª
              </text>
            </g>
          );
        })}
      </svg>
      {style.showLabels && (
        <div style={{ fontSize: 14, fontWeight: 600, color: style.textColor, textAlign: 'center' }}>{label}</div>
      )}
    </div>
  );
}

/* ── Triângulo de Pascal com célula destacada ──────────────────────────────── */

function binom(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - i + 1)) / i;
  return Math.round(r);
}

export function PascalTriangle({
  n, highlightK, highlightRow = true, label, style,
}: {
  /** Linha a destacar (0-indexada). */
  n: number;
  /** Coluna a destacar na linha n. Se null, destaca a linha inteira. */
  highlightK: number | null;
  /** Destacar a linha inteira (para subconjuntos = soma da linha). */
  highlightRow?: boolean;
  label: string;
  style: ModelStyle;
}) {
  const rows = Math.min(n, 10); // limita a altura para caber
  const cell = 40, vgap = 38, pad = 14;
  const W = pad * 2 + (rows + 1) * cell;
  const H = pad * 2 + (rows + 1) * vgap + 20;

  const nodes = [];
  for (let r = 0; r <= rows; r++) {
    const rowWidth = (r + 1) * cell;
    const startX = (W - rowWidth) / 2;
    for (let k = 0; k <= r; k++) {
      const x = startX + k * cell + cell / 2;
      const y = pad + r * vgap + cell / 2;
      const isTargetRow = r === n;
      const isTargetCell = isTargetRow && highlightK !== null && k === highlightK;
      const highlighted = isTargetCell || (isTargetRow && highlightRow && highlightK === null);
      nodes.push(
        <g key={`${r}-${k}`}>
          <circle cx={x} cy={y} r={cell / 2 - 3}
            fill={highlighted ? style.fill : style.empty}
            fillOpacity={highlighted ? 0.9 : 0.25}
            stroke={style.border} strokeWidth={style.thickness} />
          <text x={x} y={y} textAnchor="middle" dominantBaseline="middle"
            fontFamily={style.fontFamily ?? 'Inter, sans-serif'}
            fontSize={13} fontWeight={highlighted ? 700 : 400}
            fill={style.textColor}>{binom(r, k)}</text>
        </g>,
      );
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block' }}>
        {nodes}
      </svg>
      {style.showLabels && (
        <div style={{ fontSize: 14, fontWeight: 600, color: style.textColor, textAlign: 'center' }}>{label}</div>
      )}
    </div>
  );
}
