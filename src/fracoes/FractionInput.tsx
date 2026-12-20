import { useState, useEffect } from 'react'

interface FractionInputProps {
  num: number
  den: number
  onNum: (v: number) => void
  onDen: (v: number) => void
  minDen?: number
}

/**
 * Entrada de fração empilhada (numerador em cima, barra, denominador embaixo).
 *
 * Usa buffer de texto para permitir apagar o campo e digitar outro número sem
 * que a validação (denominador >= minDen) force o valor de volta a cada tecla.
 * A regra do mínimo é aplicada quando há um número válido ou ao sair do campo.
 */
export default function FractionInput({ num, den, onNum, onDen, minDen = 1 }: FractionInputProps) {
  const [numText, setNumText] = useState(String(num))
  const [denText, setDenText] = useState(String(den))

  // Sincroniza o buffer quando o valor externo muda (slider, reset).
  useEffect(() => { setNumText(String(num)) }, [num])
  useEffect(() => { setDenText(String(den)) }, [den])

  const handleNumChange = (raw: string) => {
    setNumText(raw)
    if (raw === '' || raw === '-') return // deixa digitar
    const v = parseInt(raw, 10)
    if (!Number.isNaN(v)) onNum(v)
  }

  const handleNumBlur = () => {
    const v = parseInt(numText, 10)
    const final = Number.isNaN(v) ? 0 : v
    onNum(final)
    setNumText(String(final))
  }

  const handleDenChange = (raw: string) => {
    setDenText(raw)
    if (raw === '') return // deixa apagar para digitar outro número
    const v = parseInt(raw, 10)
    if (!Number.isNaN(v) && v >= minDen) onDen(v)
  }

  const handleDenBlur = () => {
    const v = parseInt(denText, 10)
    const final = Number.isNaN(v) || v < minDen ? minDen : v
    onDen(final)
    setDenText(String(final))
  }

  return (
    <div className="frac-stacked-input">
      <input
        type="number"
        className="frac-stacked-num"
        value={numText}
        onChange={e => handleNumChange(e.target.value)}
        onBlur={handleNumBlur}
      />
      <div className="frac-stacked-bar" />
      <input
        type="number"
        className="frac-stacked-den"
        value={denText}
        min={minDen}
        onChange={e => handleDenChange(e.target.value)}
        onBlur={handleDenBlur}
      />
    </div>
  )
}
