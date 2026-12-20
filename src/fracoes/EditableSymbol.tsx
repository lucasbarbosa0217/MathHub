import type { ReactNode } from 'react'

/**
 * Símbolo matemático da imagem (×, ÷, =, +, etc.) que é:
 * - estilizável: cor e fonte vêm do painel (tamanho herda o `em` do container,
 *   que já segue o controle de tamanho da fonte);
 * - editável: clicar e reescrever ou apagar, como na Combinatória.
 */
export function EditableSymbol({
  children, color, fontFamily,
}: {
  children: ReactNode; color?: string; fontFamily?: string;
}) {
  return (
    <div
      className="frac-math-symbol"
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      style={{
        color,
        fontFamily,
        outline: 'none',
        cursor: 'text',
        // tamanho relativo: herda o fontScale aplicado no container de captura
        fontSize: '2em',
      }}
    >
      {children}
    </div>
  )
}
