import { useState, useRef, useEffect, useCallback } from 'react'
import { lcm, POINT_COLORS } from './utils'
import { ExportBar } from '../lib/ExportBar'
import type { FracoesProps } from './types'

interface FractionPoint { num: number; den: number }

/** Rótulo de fração empilhado (num / den), opcionalmente escalado pela fonte. */
function drawFractionLabel(
  ctx: CanvasRenderingContext2D,
  num: number, den: number,
  x: number, y: number,
  color: string, hide: boolean, thickness = 2,
  fontFamily = 'Inter, sans-serif', fontScale = 1,
) {
  if (hide) {
    ctx.font = `bold ${Math.round(20 * fontScale)}px ${fontFamily}`
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.fillText('?', x, y)
    return
  }
  const ns = String(num), ds = String(den)
  ctx.font = `bold ${Math.round(15 * fontScale)}px ${fontFamily}`
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.fillText(ns, x, y - 4 * fontScale)
  const lw = Math.max(ctx.measureText(ns).width, ctx.measureText(ds).width) + 6
  ctx.beginPath()
  ctx.moveTo(x - lw / 2, y + 2 * fontScale)
  ctx.lineTo(x + lw / 2, y + 2 * fontScale)
  ctx.strokeStyle = color
  ctx.lineWidth = thickness
  ctx.stroke()
  ctx.fillText(ds, x, y + 18 * fontScale)
}

export function renderRetaOnCanvas(
  canvas: HTMLCanvasElement,
  fractions: FractionPoint[],
  hideLabels: boolean,
  thickness = 2,
  _borderColor = '#333',
  fontFamily = 'Inter, sans-serif',
  fontScale = 1,
) {
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  const margin = 60
  const y = 110
  const width = canvas.width - margin * 2

  const values = fractions.map(f => f.num / f.den)
  let minVal = Math.floor(Math.min(...values, 0))
  let maxVal = Math.ceil(Math.max(...values, 0))
  minVal = Math.min(minVal, 0)
  maxVal = Math.max(maxVal, 0)

  const range = maxVal - minVal || 1
  const step = width / range

  let mmc = fractions.map(f => f.den).reduce((acc, d) => lcm(acc, d), 1)
  mmc = Math.min(mmc, 20)

  // Axis line
  ctx.beginPath()
  ctx.moveTo(margin, y)
  ctx.lineTo(margin + width, y)
  ctx.strokeStyle = '#9ba8bf'
  ctx.lineWidth = thickness
  ctx.stroke()

  // Arrows
  ctx.beginPath()
  ctx.moveTo(margin + width, y)
  ctx.lineTo(margin + width - 10, y - 6)
  ctx.lineTo(margin + width - 10, y + 6)
  ctx.closePath()
  ctx.fillStyle = '#9ba8bf'
  ctx.fill()

  ctx.beginPath()
  ctx.moveTo(margin, y)
  ctx.lineTo(margin + 10, y - 6)
  ctx.lineTo(margin + 10, y + 6)
  ctx.closePath()
  ctx.fill()

  // Ticks
  for (let i = minVal; i <= maxVal; i++) {
    const baseX = margin + (i - minVal) * step
    ctx.beginPath()
    ctx.moveTo(baseX, y - 14)
    ctx.lineTo(baseX, y + 14)
    ctx.strokeStyle = '#9ba8bf'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.font = `bold ${Math.round(15 * fontScale)}px ${fontFamily}`
    ctx.fillStyle = '#9ba8bf'
    ctx.textAlign = 'center'
    ctx.fillText(String(i), baseX, y + 32)

    if (i < maxVal) {
      for (let j = 1; j < mmc; j++) {
        const x = baseX + (j / mmc) * step
        ctx.beginPath()
        ctx.moveTo(x, y - 7)
        ctx.lineTo(x, y + 7)
        ctx.strokeStyle = '#3a4560'
        ctx.lineWidth = 1
        ctx.stroke()
      }
    }
  }

  // Agrupa frações pelo valor (mesma posição na reta), preservando a cor de cada uma.
  interface Marked { f: FractionPoint; color: string }
  const groups = new Map<number, Marked[]>()
  fractions.forEach((f, i) => {
    const value = f.num / f.den
    const key = Math.round(value * 1e6) / 1e6
    const col = POINT_COLORS[i % POINT_COLORS.length]
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push({ f, color: col })
  })

  // Desenha cada ponto. Se houver mais de uma fração no mesmo valor, o círculo
  // é dividido em fatias (uma por fração, na sua cor) e os rótulos ficam lado a
  // lado acima do ponto, cada um ligado à sua fatia por uma linha.
  const r = 9
  groups.forEach((marks, value) => {
    const posX = margin + (value - minVal) * step
    const slice = (2 * Math.PI) / marks.length

    if (marks.length === 1) {
      ctx.beginPath()
      ctx.arc(posX, y, r, 0, Math.PI * 2)
      ctx.fillStyle = marks[0].color
      ctx.fill()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 1.5
      ctx.stroke()
      drawFractionLabel(ctx, marks[0].f.num, marks[0].f.den, posX, y - 28, marks[0].color, hideLabels, thickness, fontFamily, fontScale)
      return
    }

    // círculo dividido em fatias; começa à esquerda para a fatia 0 casar com o
    // rótulo mais à esquerda (evita inversão cor↔rótulo).
    marks.forEach((m, k) => {
      const start = Math.PI / 2 + k * slice
      ctx.beginPath()
      ctx.moveTo(posX, y)
      ctx.arc(posX, y, r, start, start + slice)
      ctx.closePath()
      ctx.fillStyle = m.color
      ctx.fill()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 1.2
      ctx.stroke()
    })
    // contorno do círculo inteiro
    ctx.beginPath()
    ctx.arc(posX, y, r, 0, Math.PI * 2)
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 1.5
    ctx.stroke()

    // rótulos lado a lado, acima do ponto; a linha sai da borda do círculo na
    // direção do próprio rótulo (não da fatia), então nunca se cruzam.
    const spacing = 42 * fontScale
    const labelY = y - 56 * fontScale
    const totalW = (marks.length - 1) * spacing
    marks.forEach((m, k) => {
      const labelX = posX - totalW / 2 + k * spacing
      const labelBottom = labelY + 12 * fontScale
      // origem da linha: ponto na borda do círculo apontando para o rótulo
      const ang = Math.atan2(labelBottom - y, labelX - posX)
      const sx = posX + Math.cos(ang) * r
      const sy = y + Math.sin(ang) * r
      ctx.beginPath()
      ctx.moveTo(sx, sy)
      ctx.lineTo(labelX, labelBottom)
      ctx.strokeStyle = m.color
      ctx.lineWidth = 1.3
      ctx.stroke()
      drawFractionLabel(ctx, m.f.num, m.f.den, labelX, labelY, m.color, hideLabels, thickness, fontFamily, fontScale)
    })
  })
}

export default function NumberLine({ thickness, borderFill, globalHideLabel, exportOptions, captureBg, textColor, fontFamily, fontScale }: FracoesProps) {
  const [fractions, setFractions] = useState<FractionPoint[]>([{ num: 1, den: 4 }, { num: 3, den: 4 }])
  const [localHide, setLocalHide] = useState(false)
  const hideLabels = localHide || globalHideLabel
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const captureRef = useRef<HTMLDivElement>(null)

  const redraw = useCallback(() => {
    if (canvasRef.current) {
      renderRetaOnCanvas(canvasRef.current, fractions, hideLabels, thickness, borderFill, fontFamily ?? 'Inter, sans-serif', fontScale)
    }
  }, [fractions, hideLabels, thickness, borderFill, fontFamily, fontScale])

  useEffect(() => { redraw() }, [redraw])

  const updateFraction = (idx: number, field: 'num' | 'den', val: string) => {
    setFractions(prev => prev.map((f, i) => {
      if (i !== idx) return f
      const newVal = field === 'den' ? Math.max(1, parseInt(val) || 1) : (parseInt(val) || 0)
      return { ...f, [field]: newVal }
    }))
  }

  const addFraction = () => setFractions(prev => [...prev, { num: 1, den: 2 }])
  const removeFraction = (idx: number) => setFractions(prev => prev.filter((_, i) => i !== idx))

  return (
    <>
      <div className="frac-controls">
        <label className="frac-checkbox-label">
          <input type="checkbox" checked={hideLabels} onChange={e => setLocalHide(e.target.checked)} />
          Ocultar frações
        </label>
      </div>

      <div className="frac-reta-list">
        {fractions.map((f, i) => (
          <div key={i} className="frac-reta-row">
            <span className="frac-color-dot" style={{ background: POINT_COLORS[i % POINT_COLORS.length] }} />
            <label style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-3)' }}>Fração {i + 1}:</label>
            <input type="number" value={f.num} onChange={e => updateFraction(i, 'num', e.target.value)} />
            <span style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--text-2)' }}>/</span>
            <input type="number" value={f.den} min="1" onChange={e => updateFraction(i, 'den', e.target.value)} />
            {fractions.length > 1 && (
              <button className="frac-btn frac-btn-remove" onClick={() => removeFraction(i)}>Remover</button>
            )}
          </div>
        ))}
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <button className="frac-btn frac-btn-add" onClick={addFraction}>+ Adicionar fração</button>
      </div>

      <div className="frac-scroll-wrapper">
        <div className="frac-capture-zone" ref={captureRef} style={{ display: 'block', background: captureBg, color: textColor }}>
          <canvas ref={canvasRef} width={860} height={200} style={{ display: 'block' }} />
        </div>
      </div>

      <ExportBar captureRef={captureRef} filename="reta-numerica" options={exportOptions} />
    </>
  )
}
