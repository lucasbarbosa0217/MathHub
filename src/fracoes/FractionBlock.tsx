import type { ShapeType } from './utils'
import { getBestGrid } from './utils'

interface FractionBlockProps {
  num: number
  den: number
  shape?: ShapeType
  numeratorFill?: string
  unfilledFill?: string
  opTop?: string | null
  opBot?: string | null
  hideLabel?: boolean
  thickness?: number
  borderFill?: string
}

function drawSVG(
  shape: ShapeType,
  filled: number,
  total: number,
  numeratorFill: string,
  unfilledFill: string,
  thickness: number,
  borderFill: string,
): SVGSVGElement {
  const width = 260
  let height = 260
  const padding = 20
  const minBlockSize = 24

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')

  if (shape === 'rect') {
    const { cols, rows } = getBestGrid(total)
    let cw = (width - padding) / cols
    let ch = (height - padding) / rows
    let finalWidth = width
    let finalHeight = height

    if (cw < minBlockSize) { cw = minBlockSize; finalWidth = cols * cw + padding }
    if (ch < minBlockSize) { ch = minBlockSize; finalHeight = rows * ch + padding }

    svg.setAttribute('width', String(finalWidth))
    svg.setAttribute('height', String(finalHeight))
    svg.setAttribute('viewBox', `0 0 ${finalWidth} ${finalHeight}`)

    for (let i = 0; i < total; i++) {
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
      const col = i % cols
      const row = Math.floor(i / cols)
      rect.setAttribute('x', String(padding / 2 + col * cw))
      rect.setAttribute('y', String(padding / 2 + row * ch))
      rect.setAttribute('width', String(Math.max(0, cw - thickness)))
      rect.setAttribute('height', String(Math.max(0, ch - thickness)))
      rect.setAttribute('fill', i < filled ? numeratorFill : unfilledFill)
      rect.setAttribute('stroke', borderFill)
      rect.setAttribute('stroke-width', String(thickness))
      rect.setAttribute('rx', '7')
      rect.setAttribute('ry', '7')
      svg.appendChild(rect)
    }
  } else {
    svg.setAttribute('width', String(width))
    svg.setAttribute('height', String(height))
    const cx = width / 2
    const cy = height / 2
    const r = width * 0.42 - thickness / 2

    if (total === 1) {
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
      c.setAttribute('cx', String(cx))
      c.setAttribute('cy', String(cy))
      c.setAttribute('r', String(r))
      c.setAttribute('fill', filled >= 1 ? numeratorFill : unfilledFill)
      c.setAttribute('stroke', borderFill)
      c.setAttribute('stroke-width', String(thickness))
      svg.appendChild(c)
    } else {
      const ang = (2 * Math.PI) / total
      for (let i = 0; i < total; i++) {
        const sA = i * ang - Math.PI / 2
        const eA = (i + 1) * ang - Math.PI / 2
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path')
        let d = `M ${cx} ${cy} `

        if (shape === 'star') {
          const outerR = r
          const innerR = r * 0.45
          const midA = (sA + eA) / 2
          d += `L ${cx + outerR * Math.cos(sA)} ${cy + outerR * Math.sin(sA)} L ${cx + innerR * Math.cos(midA)} ${cy + innerR * Math.sin(midA)} L ${cx + outerR * Math.cos(eA)} ${cy + outerR * Math.sin(eA)} Z`
        } else if (shape === 'poly') {
          d += `L ${cx + r * Math.cos(sA)} ${cy + r * Math.sin(sA)} L ${cx + r * Math.cos(eA)} ${cy + r * Math.sin(eA)} Z`
        } else {
          d += `L ${cx + r * Math.cos(sA)} ${cy + r * Math.sin(sA)} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(eA)} ${cy + r * Math.sin(eA)} Z`
        }

        p.setAttribute('d', d)
        p.setAttribute('fill', i < filled ? numeratorFill : unfilledFill)
        p.setAttribute('stroke', borderFill)
        p.setAttribute('stroke-width', String(thickness))
        p.setAttribute('stroke-linecap', 'round')
        p.setAttribute('stroke-linejoin', 'round')
        svg.appendChild(p)
      }
    }
  }

  return svg
}

export default function FractionBlock({
  num,
  den,
  shape = 'rect',
  numeratorFill = 'rgba(107, 184, 255, 0.9)',
  unfilledFill = 'rgba(220,220,220,0.55)',
  opTop = null,
  opBot = null,
  hideLabel = false,
  thickness = 2,
  borderFill = 'rgba(51,51,51,1)',
}: FractionBlockProps) {
  const svgCount = Math.ceil(Math.abs(num) / den) || 1

  return (
    <div className="frac-fraction-group">
      <div className="frac-unit-stack">
        {Array.from({ length: svgCount }).map((_, i) => {
          const rem = Math.abs(num) - i * den
          const fill = Math.min(den, rem)
          const svgEl = drawSVG(shape, fill, den, numeratorFill, unfilledFill, thickness, borderFill)
          return (
            <div key={i} dangerouslySetInnerHTML={{ __html: svgEl.outerHTML }} />
          )
        })}
      </div>
      {!hideLabel && (
        <div className="frac-math-label">
          <div contentEditable suppressContentEditableWarning spellCheck={false} style={{ outline: 'none', cursor: 'text' }}>
            {num}
            {opTop && <span className="frac-op-indicator frac-op-top">{opTop}</span>}
          </div>
          <div className="frac-fraction-line" />
          <div contentEditable suppressContentEditableWarning spellCheck={false} style={{ outline: 'none', cursor: 'text' }}>
            {den}
            {opBot && <span className="frac-op-indicator frac-op-bot">{opBot}</span>}
          </div>
        </div>
      )}
    </div>
  )
}
