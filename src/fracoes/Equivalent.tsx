import { useState, useMemo, useRef } from 'react'
import FractionBlock from './FractionBlock'
import FractionInput from './FractionInput'
import { gcd, estimateImageCount } from './utils'
import { ExportBar } from '../lib/ExportBar'
import { EditableSymbol } from './EditableSymbol'
import type { FracoesProps } from './types'

export default function Equivalent({ thickness, numeratorFill, unfilledFill, borderFill, globalHideLabel, exportOptions, captureBg, textColor, fontFamily }: FracoesProps) {
  const [num, setNum] = useState(4)
  const [den, setDen] = useState(8)
  const [mode, setMode] = useState<'mult' | 'div'>('mult')
  const [multFactor, setMultFactor] = useState(2)
  const [divIdx, setDivIdx] = useState(0)
  const captureRef = useRef<HTMLDivElement>(null)

  const divisors = useMemo(() => {
    const common = gcd(Math.abs(num), Math.abs(den))
    const list: number[] = []
    for (let i = 1; i <= common; i++) if (common % i === 0) list.push(i)
    return list
  }, [num, den])

  const isIrreducible = divisors.length <= 1
  const safeDivIdx = Math.min(divIdx, divisors.length - 1)
  const divVal = divisors[safeDivIdx] || 1
  const activeMode = isIrreducible ? 'mult' : mode

  const newNum = activeMode === 'mult' ? num * multFactor : num / divVal
  const newDen = activeMode === 'mult' ? den * multFactor : den / divVal

  const tot = estimateImageCount(num, den) + estimateImageCount(newNum, newDen)
  const warnHeavy = tot > 12

  const opLabel = activeMode === 'mult'
    ? { top: `×${multFactor}`, bot: `×${multFactor}` }
    : { top: `÷${divVal}`, bot: `÷${divVal}` }

  return (
    <>
      <div className="frac-controls">
        <FractionInput num={num} den={den} onNum={setNum} onDen={setDen} />

        <div className="frac-switch-container">
          <button className={`frac-switch-btn ${activeMode === 'mult' ? 'active' : ''}`} onClick={() => setMode('mult')}>
            Multiplicar
          </button>
          {!isIrreducible && (
            <button className={`frac-switch-btn ${activeMode === 'div' ? 'active' : ''}`} onClick={() => setMode('div')}>
              Simplificar
            </button>
          )}
        </div>

        {activeMode === 'mult' ? (
          <div className="frac-slider-wrapper">
            <span style={{ whiteSpace: 'nowrap' }}>Fator: <strong>{multFactor}</strong></span>
            <input type="range" min="1" max="10" value={multFactor} onChange={e => setMultFactor(Number(e.target.value))} />
          </div>
        ) : (
          <div className="frac-slider-wrapper">
            <span style={{ whiteSpace: 'nowrap' }}>Divisor: <strong>{divVal}</strong></span>
            <input type="range" min="0" max={divisors.length - 1} value={safeDivIdx} onChange={e => setDivIdx(Number(e.target.value))} />
          </div>
        )}

        {isIrreducible && <span className="frac-info-tag">Irredutível</span>}
        {warnHeavy && <span className="frac-warn-badge">⚠ Muitas imagens!</span>}
      </div>

      <div className="frac-scroll-wrapper">
        <div className="frac-capture-zone" ref={captureRef} style={{ background: captureBg, color: textColor, fontFamily }}>
          <div className="frac-result-row">
            <FractionBlock
              num={num} den={den} shape="circle"
              numeratorFill={numeratorFill} unfilledFill={unfilledFill}
              opTop={opLabel.top} opBot={opLabel.bot}
              hideLabel={globalHideLabel} thickness={thickness} borderFill={borderFill}
            />
            <EditableSymbol color={textColor} fontFamily={fontFamily}>=</EditableSymbol>
            <FractionBlock
              num={newNum} den={newDen} shape="circle"
              numeratorFill={numeratorFill} unfilledFill={unfilledFill}
              hideLabel={globalHideLabel} thickness={thickness} borderFill={borderFill}
            />
          </div>
        </div>
      </div>

      <ExportBar captureRef={captureRef} filename={`equivalente-${num}-${den}`} options={exportOptions} />
    </>
  )
}
