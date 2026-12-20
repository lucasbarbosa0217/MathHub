import { useState, useRef } from 'react'
import FractionBlock from './FractionBlock'
import FractionInput from './FractionInput'
import { gcd, lcm, estimateImageCount } from './utils'
import { ExportBar } from '../lib/ExportBar'
import { MultiplicationAreaModel, DivisionMeasureModel } from './OperationModels'
import { EditableSymbol } from './EditableSymbol'
import type { FracoesProps } from './types'

export default function Calculator({ thickness, numeratorFill, unfilledFill, borderFill, globalHideLabel, exportOptions, captureBg, textColor, fontFamily, secondFill }: FracoesProps) {
  const [n1, setN1] = useState(1)
  const [d1, setD1] = useState(2)
  const [n2, setN2] = useState(1)
  const [d2, setD2] = useState(4)
  const [op, setOp] = useState('+')
  const captureRef = useRef<HTMLDivElement>(null)

  const isAddSub = op === '+' || op === '−'

  // Soma/subtração usam denominador comum; multiplicação/divisão, não.
  const cD = lcm(d1, d2)
  let resN: number
  let resD: number
  if (op === '+') { resN = n1 * (cD / d1) + n2 * (cD / d2); resD = cD }
  else if (op === '−') { resN = n1 * (cD / d1) - n2 * (cD / d2); resD = cD }
  else if (op === '×') { resN = n1 * n2; resD = d1 * d2 }
  else { resN = n1 * d2; resD = d1 * n2 } // ÷

  const rg = gcd(Math.abs(resN), Math.abs(resD)) || 1

  const allFractions: [number, number][] = [
    [n1, d1], [n2, d2],
    ...(isAddSub && d1 !== d2 ? [[n1 * (cD / d1), cD], [n2 * (cD / d2), cD]] as [number, number][] : []),
    [resN, resD],
  ]
  const tot = allFractions.reduce((a, [n, d]) => a + estimateImageCount(n, d), 0)
  const warnHeavy = tot > 12

  const props = { shape: 'circle' as const, numeratorFill, unfilledFill, hideLabel: globalHideLabel, thickness, borderFill }

  // 2ª cor (editável no painel) para distinguir os dois fatores.
  const modelStyle = {
    fillA: numeratorFill,
    fillB: secondFill,
    empty: unfilledFill,
    border: borderFill,
    thickness,
    showLabels: !globalHideLabel,
    textColor,
    fontFamily,
  }

  return (
    <>
      <div className="frac-controls">
        <FractionInput num={n1} den={d1} onNum={setN1} onDen={setD1} />

        <select className="frac-select" value={op} onChange={e => setOp(e.target.value)}>
          <option value="+">+</option>
          <option value="−">−</option>
          <option value="×">×</option>
          <option value="÷">÷</option>
        </select>

        <FractionInput num={n2} den={d2} onNum={setN2} onDen={setD2} />

        {isAddSub && warnHeavy && <span className="frac-warn-badge">⚠ Muitas imagens!</span>}
      </div>

      {op === '×' && (
        <div style={{ fontSize: '0.82rem', color: 'var(--text-3)', marginBottom: '0.75rem' }}>
          Modelo de área: um retângulo de lados iguais às frações. A área total é o produto.
        </div>
      )}
      {op === '÷' && (
        <div style={{ fontSize: '0.82rem', color: 'var(--text-3)', marginBottom: '0.75rem' }}>
          Modelo de medida: quantas vezes o divisor cabe no dividendo.
        </div>
      )}

      <div className="frac-scroll-wrapper">
        <div className="frac-capture-zone" ref={captureRef} style={{ background: captureBg, color: textColor, fontFamily }}>
          {op === '×' ? (
            <div className="frac-result-row">
              <MultiplicationAreaModel n1={n1} d1={d1} n2={n2} d2={d2} style={modelStyle} />
            </div>
          ) : op === '÷' ? (
            <div className="frac-result-row">
              <DivisionMeasureModel n1={n1} d1={d1} n2={n2} d2={d2} style={modelStyle} />
            </div>
          ) : (
            <div className="frac-result-row">
              <FractionBlock num={n1} den={d1} {...props} />
              <EditableSymbol color={textColor} fontFamily={fontFamily}>{op}</EditableSymbol>
              <FractionBlock num={n2} den={d2} {...props} />
              <EditableSymbol color={textColor} fontFamily={fontFamily}>=</EditableSymbol>
              {d1 !== d2 && (
                <>
                  <FractionBlock num={n1 * (cD / d1)} den={cD} {...props} />
                  <EditableSymbol color={textColor} fontFamily={fontFamily}>{op}</EditableSymbol>
                  <FractionBlock num={n2 * (cD / d2)} den={cD} {...props} />
                  <EditableSymbol color={textColor} fontFamily={fontFamily}>=</EditableSymbol>
                </>
              )}
              <FractionBlock num={resN} den={resD} {...props} />
              {rg > 1 && (
                <>
                  <EditableSymbol color={textColor} fontFamily={fontFamily}>=</EditableSymbol>
                  <FractionBlock num={resN / rg} den={resD / rg} {...props} />
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <ExportBar captureRef={captureRef} filename={`calculo-${n1}-${d1}-${op}-${n2}-${d2}`} options={exportOptions} />
    </>
  )
}
