import { useState, useRef } from 'react'
import FractionBlock from './FractionBlock'
import FractionInput from './FractionInput'
import { estimateImageCount } from './utils'
import type { ShapeType } from './utils'
import { ExportBar } from '../lib/ExportBar'
import type { FracoesProps } from './types'

export default function Visualizer({ thickness, numeratorFill, unfilledFill, borderFill, globalHideLabel, exportOptions, captureBg, textColor, fontFamily }: FracoesProps) {
  const [num, setNum] = useState(3)
  const [den, setDen] = useState(4)
  const [shape, setShape] = useState<ShapeType>('rect')
  const captureRef = useRef<HTMLDivElement>(null)

  const count = estimateImageCount(num, den)
  const warnHeavy = count > 12

  const handleDenChange = (val: string) => {
    const d = Math.max(1, parseInt(val) || 1)
    setDen(d)
    if (d < 3 && (shape === 'star' || shape === 'poly')) setShape('circle')
  }

  return (
    <>
      <div className="frac-controls">
        <FractionInput num={num} den={den} onNum={setNum} onDen={(d) => handleDenChange(String(d))} />
        <select className="frac-select" value={shape} onChange={e => setShape(e.target.value as ShapeType)}>
          <option value="circle">Círculos</option>
          <option value="rect">Retângulos</option>
          <option value="star" disabled={den < 3}>Estrelas</option>
          <option value="poly" disabled={den < 3}>Polígonos</option>
        </select>
        {warnHeavy && <span className="frac-warn-badge">⚠ Muitas imagens!</span>}
      </div>

      <div className="frac-scroll-wrapper">
        <div className="frac-capture-zone" ref={captureRef} style={{ background: captureBg, color: textColor, fontFamily }}>
          <div className="frac-result-row">
            <FractionBlock
              num={num} den={den} shape={shape}
              numeratorFill={numeratorFill} unfilledFill={unfilledFill}
              hideLabel={globalHideLabel} thickness={thickness} borderFill={borderFill}
            />
          </div>
        </div>
      </div>

      <ExportBar captureRef={captureRef} filename={`fracao-${num}-${den}`} options={exportOptions} />
    </>
  )
}
