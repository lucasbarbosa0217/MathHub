/**
 * Modelos visuais de multiplicação e divisão de frações.
 *
 * Princípio central: TODAS as representações de uma mesma imagem usam o MESMO
 * inteiro de referência. O "1" (um quadrado na multiplicação, um segmento na
 * divisão) tem sempre o mesmo tamanho em pixels, para a comparação fazer
 * sentido — inclusive com frações impróprias, que ocupam mais de um inteiro.
 *
 * Multiplicação (modelo de área / "fração de fração"): o mesmo quadrado unitário
 * é cortado em colunas pela 1ª fração e em linhas pela 2ª. A região duplamente
 * sombreada é o produto.
 *
 * Divisão (modelo de medida, "quantos cabem"): dividendo, divisor e a medição
 * ficam na mesma régua, onde 1 inteiro = unidade fixa.
 *
 * Referências didáticas (conteúdo reformulado para conformidade de licença):
 * - Área / mesmo quadrado: coddy.tech, solvetutor.com, this-calculator.com,
 *   effortlessmath.com, mathmonks.com
 * - Medida: maisonetmath.com, doe.virginia.gov
 */

import type { ReactNode } from 'react';
import { gcd, lcm } from './utils';

interface ModelStyle {
  /** Cor da 1ª fração (colunas / dividendo). */
  fillA: string;
  /** Cor da 2ª fração (linhas / divisor) e do resultado. */
  fillB: string;
  /** Cor da área vazia. */
  empty: string;
  /** Cor da borda/grade. */
  border: string;
  /** Espessura da borda/grade. */
  thickness: number;
  /** Mostrar rótulos de texto no modelo. */
  showLabels: boolean;
  /** Cor do texto dos rótulos. */
  textColor: string;
  /** Família de fonte dos rótulos. */
  fontFamily?: string;
}

const U_MULT = 132; // lado de UM inteiro (quadrado) na multiplicação, em px
const U_DIV = 96;   // comprimento de UM inteiro (segmento) na divisão, em px

function Caption({ children, style }: { children: ReactNode; style: ModelStyle }) {
  return (
    <div
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 4, fontSize: '0.95em', fontWeight: 600, color: style.textColor, textAlign: 'center', fontFamily: style.fontFamily, outline: 'none', cursor: 'text' }}
    >
      {children}
    </div>
  );
}

/** Símbolo de operação grande (×, =) entre os quadros do modelo. Editável. */
function BigSymbol({ children, style }: { children: ReactNode; style: ModelStyle }) {
  return (
    <div
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      style={{ fontSize: '2.4em', fontWeight: 700, color: style.textColor, fontFamily: style.fontFamily, alignSelf: 'center', padding: '0 2px', outline: 'none', cursor: 'text' }}
    >
      {children}
    </div>
  );
}

/** Fração empilhada (num sobre den) inline, para usar nos textos dos modelos. */
function FracText({ num, den, style }: { num: number; den: number; style: ModelStyle }) {
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', lineHeight: 1.05, margin: '0 2px', fontFamily: style.fontFamily }}>
      <span>{num}</span>
      <span style={{ borderTop: `1.5px solid ${style.textColor}`, width: '100%', minWidth: '0.8em' }} />
      <span>{den}</span>
    </span>
  );
}

function Step({ title, children, style }: { title: ReactNode; children: ReactNode; style: ModelStyle }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      {children}
      {style.showLabels && <Caption style={style}>{title}</Caption>}
    </div>
  );
}

/* ── Multiplicação: o MESMO quadrado unitário ──────────────────────────────── */

/**
 * Desenha uma grade retangular sobre um ou mais quadrados unitários de lado U.
 * - wholesX × wholesY = quantos inteiros cabem em cada direção (≥ as frações).
 * - Divide cada inteiro em d1 colunas e d2 linhas.
 * - `shade` decide o preenchimento de cada célula (c, r) em coordenadas de célula
 *   global (0..cols-1, 0..rows-1).
 */
function UnitGrid({
  d1, d2, wholesX, wholesY, shade, style, showInnerGrid = true,
}: {
  d1: number; d2: number; wholesX: number; wholesY: number;
  shade: (c: number, r: number) => { fill: string; opacity: number };
  style: ModelStyle; showInnerGrid?: boolean;
}) {
  const cols = d1 * wholesX;
  const rows = d2 * wholesY;
  const pad = 1;
  const cw = (U_MULT * wholesX) / cols;
  const ch = (U_MULT * wholesY) / rows;
  const W = cols * cw + pad * 2;
  const H = rows * ch + pad * 2;

  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const s = shade(c, r);
      cells.push(
        <rect key={`${r}-${c}`} x={pad + c * cw} y={pad + r * ch} width={cw} height={ch}
          fill={s.fill} fillOpacity={s.opacity}
          stroke={showInnerGrid ? style.border : 'none'}
          strokeWidth={showInnerGrid ? style.thickness : 0} />,
      );
    }
  }

  // Linhas grossas marcando cada inteiro.
  const wholeLines = [];
  for (let i = 1; i < wholesX; i++) {
    const x = pad + i * U_MULT;
    wholeLines.push(<line key={`vx-${i}`} x1={x} y1={pad} x2={x} y2={H - pad} stroke={style.border} strokeWidth={style.thickness + 2} />);
  }
  for (let j = 1; j < wholesY; j++) {
    const y = pad + j * U_MULT;
    wholeLines.push(<line key={`hy-${j}`} x1={pad} y1={y} x2={W - pad} y2={y} stroke={style.border} strokeWidth={style.thickness + 2} />);
  }

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block' }}>
      {cells}
      {wholeLines}
      <rect x={pad} y={pad} width={W - pad * 2} height={H - pad * 2} fill="none" stroke={style.border} strokeWidth={style.thickness + 1} />
    </svg>
  );
}

export function MultiplicationAreaModel({
  n1, d1, n2, d2, style,
}: {
  n1: number; d1: number; n2: number; d2: number; style: ModelStyle;
}) {
  const a1 = Math.max(0, n1), a2 = Math.max(0, n2);
  // Quantos inteiros cada lado precisa (impróprias ocupam >1 quadrado).
  const wholesX = Math.max(1, Math.ceil(a1 / d1));
  const wholesY = Math.max(1, Math.ceil(a2 / d2));

  const prodN = a1 * a2;
  const prodD = d1 * d2;
  const g = gcd(prodN, prodD) || 1;
  const canSimplify = g > 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
        {/* 1ª fração: colunas sombreadas no mesmo quadrado */}
        <Step title={<><FracText num={n1} den={d1} style={style} /> (colunas)</>} style={style}>
          <UnitGrid d1={d1} d2={1} wholesX={wholesX} wholesY={1} style={style}
            shade={(c) => (c < a1 ? { fill: style.fillA, opacity: 0.85 } : { fill: style.empty, opacity: 0.3 })} />
        </Step>

        <BigSymbol style={style}>×</BigSymbol>

        {/* 2ª fração: linhas sombreadas no mesmo quadrado */}
        <Step title={<><FracText num={n2} den={d2} style={style} /> (linhas)</>} style={style}>
          <UnitGrid d1={1} d2={d2} wholesX={1} wholesY={wholesY} style={style}
            shade={(_c, r) => (r < a2 ? { fill: style.fillB, opacity: 0.85 } : { fill: style.empty, opacity: 0.3 })} />
        </Step>
      </div>

      {/* Combinação: mesmo quadrado com a sobreposição = produto */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
        <BigSymbol style={style}>=</BigSymbol>
        <Step title={<><FracText num={n1} den={d1} style={style} /> × <FracText num={n2} den={d2} style={style} /> = <FracText num={prodN} den={prodD} style={style} />{canSimplify && <> = <FracText num={prodN / g} den={prodD / g} style={style} /></>}</>} style={style}>
        <UnitGrid d1={d1} d2={d2} wholesX={wholesX} wholesY={wholesY} style={style}
          shade={(c, r) => {
            const inCols = c < a1;
            const inRows = r < a2;
            if (inCols && inRows) return { fill: style.fillB, opacity: 0.95 };      // produto (dupla)
            if (inCols) return { fill: style.fillA, opacity: 0.35 };                // só 1ª
            if (inRows) return { fill: style.fillB, opacity: 0.35 };                // só 2ª
            return { fill: style.empty, opacity: 0.25 };
          }} />
        </Step>
      </div>
    </div>
  );
}

/* ── Divisão: mesmo inteiro, denominador comum ─────────────────────────────── */

/**
 * Barra sobre o MESMO inteiro: cada fatia 1/L mede U_DIV/L px, igual para as
 * duas frações (L = denominador comum). Desenha `fillUnits` fatias preenchidas
 * e completa até `wholeUnits` fatias vazias, para o inteiro ficar visível.
 * Linhas grossas marcam cada inteiro.
 */
function CommonBar({
  fillUnits, L, cellW, wholeUnits, fill, style, height = 38,
}: {
  fillUnits: number; L: number; cellW: number; wholeUnits: number; fill: string; style: ModelStyle; height?: number;
}) {
  const total = Math.max(fillUnits, wholeUnits);
  const W = total * cellW + 2;
  const cells = [];
  for (let i = 0; i < total; i++) {
    const on = i < fillUnits;
    cells.push(
      <rect key={i} x={1 + i * cellW} y={1} width={cellW} height={height}
        fill={on ? fill : style.empty} fillOpacity={on ? 0.85 : 0.25}
        stroke={style.border} strokeWidth={style.thickness} />,
    );
  }
  const wholeLines = [];
  for (let i = L; i < total; i += L) {
    const x = 1 + i * cellW;
    wholeLines.push(<line key={`w-${i}`} x1={x} y1={1} x2={x} y2={1 + height} stroke={style.border} strokeWidth={style.thickness + 2} />);
  }
  return (
    <svg width={W} height={height + 2} viewBox={`0 0 ${W} ${height + 2}`} style={{ display: 'block' }}>
      {cells}
      {wholeLines}
    </svg>
  );
}

export function DivisionMeasureModel({
  n1, d1, n2, d2, style,
}: {
  n1: number; d1: number; n2: number; d2: number; style: ModelStyle;
}) {
  // Denominador comum: reescreve as duas frações com o mesmo tamanho de fatia.
  const L = lcm(d1, d2);
  const a = (n1 * L) / d1; // dividendo em fatias 1/L
  const b = (n2 * L) / d2; // divisor em fatias 1/L
  const valid = b > 0 && a >= 0;
  const quotient = valid ? a / b : 0; // = (n1/d1) ÷ (n2/d2)

  // Nº de fatias que TODAS as três barras desenham (mesmo comprimento sempre).
  // Pelo menos 1 inteiro (L), e cobre o maior entre dividendo e divisor,
  // arredondando para fechar o(s) inteiro(s).
  const displayCells = Math.ceil(Math.max(a, b, L) / L) * L;
  // Cada fatia tem um tamanho mínimo, para a barra continuar legível quando o MMC é grande.
  const MIN_CELL = 14;
  const cellW = Math.max(MIN_CELL, U_DIV / L);
  const height = 44;

  const fullGroups = Math.floor(a / b + 1e-9);
  const fracUnits = a - fullGroups * b;
  const totalCells = displayCells;
  const measureW = totalCells * cellW + 2;

  const blocks = [];
  const labels = [];
  const groupLines = [];
  // Cada fatia 1/L do dividendo é desenhada individualmente (nenhuma some),
  // colorida conforme o grupo de divisor a que pertence.
  for (let i = 0; i < totalCells; i++) {
    const inDividend = i < a;
    const groupIndex = inDividend ? Math.floor(i / b) : -1;
    const isFull = groupIndex >= 0 && groupIndex < fullGroups;
    const isPartial = groupIndex >= 0 && groupIndex === fullGroups; // sobra
    let fill = style.empty;
    let opacity = 0.2;
    if (isFull) { fill = style.fillB; opacity = groupIndex % 2 === 0 ? 0.9 : 0.6; }
    else if (isPartial) { fill = style.fillB; opacity = 0.4; }
    blocks.push(
      <rect key={`c-${i}`} x={1 + i * cellW} y={1} width={cellW} height={height}
        fill={fill} fillOpacity={opacity} stroke={style.border} strokeWidth={style.thickness} />,
    );
  }
  // Linhas grossas separando cada grupo do tamanho do divisor + rótulo no centro.
  for (let k = 0; k < fullGroups; k++) {
    const x = 1 + k * b * cellW;
    if (k > 0) {
      groupLines.push(<line key={`gl-${k}`} x1={x} y1={1} x2={x} y2={1 + height} stroke={style.border} strokeWidth={style.thickness + 2} />);
    }
    labels.push(
      <text key={`l-${k}`} x={x + b * cellW / 2} y={1 + height / 2} textAnchor="middle" dominantBaseline="middle"
        fontFamily={style.fontFamily ?? 'Inter, sans-serif'} fontSize={15} fontWeight={700} fill={style.textColor}>
        {k + 1}
      </text>,
    );
  }
  // Linha separando o último grupo inteiro da sobra parcial.
  if (fracUnits > 1e-9 && fullGroups > 0) {
    const x = 1 + fullGroups * b * cellW;
    groupLines.push(<line key="gl-frac" x1={x} y1={1} x2={x} y2={1 + height} stroke={style.border} strokeWidth={style.thickness + 2} />);
  }

  const quotientLabel = Number.isInteger(quotient)
    ? String(quotient)
    : quotient.toLocaleString('pt-BR', { maximumFractionDigits: 3 });

  const converted = d1 !== d2;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12 }}>
      {converted && style.showLabels && (
        <Caption style={style}>
          No mesmo inteiro (em {L} avos): <FracText num={n1} den={d1} style={style} /> = <FracText num={a} den={L} style={style} /> e <FracText num={n2} den={d2} style={style} /> = <FracText num={b} den={L} style={style} />
        </Caption>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <CommonBar fillUnits={a} L={L} cellW={cellW} wholeUnits={displayCells} fill={style.fillA} style={style} />
        {style.showLabels && <Caption style={style}>dividendo <FracText num={n1} den={d1} style={style} />{converted && <> = <FracText num={a} den={L} style={style} /></>}</Caption>}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <CommonBar fillUnits={b} L={L} cellW={cellW} wholeUnits={displayCells} fill={style.fillB} style={style} />
        {style.showLabels && <Caption style={style}>divisor <FracText num={n2} den={d2} style={style} />{converted && <> = <FracText num={b} den={L} style={style} /></>}</Caption>}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <svg width={measureW} height={height + 2} viewBox={`0 0 ${measureW} ${height + 2}`} style={{ display: 'block' }}>
          {blocks}
          {groupLines}
          {labels}
        </svg>
        {style.showLabels && <Caption style={style}>quantos <FracText num={n2} den={d2} style={style} /> cabem em <FracText num={n1} den={d1} style={style} />? = {quotientLabel}</Caption>}
      </div>
    </div>
  );
}
