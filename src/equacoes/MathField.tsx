import { useEffect, useRef } from 'react';
import 'mathlive';
import type { MathfieldElement } from 'mathlive';

/**
 * Wrapper React para o web component <math-field> do MathLive.
 * Editor matemático visual (tipo GeoGebra): renderiza frações, raízes e
 * potências enquanto o usuário digita, e expõe o valor em LaTeX.
 */
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'math-field': React.DetailedHTMLProps<React.HTMLAttributes<MathfieldElement>, MathfieldElement>;
    }
  }
}

export interface MathFieldHandle {
  insert: (latex: string) => void;
  focus: () => void;
}

export function MathField({
  value, onChange, fontSize = 28, mathRef,
}: {
  value: string;
  onChange: (latex: string) => void;
  fontSize?: number;
  mathRef?: (h: MathFieldHandle | null) => void;
}) {
  const ref = useRef<MathfieldElement | null>(null);

  useEffect(() => {
    const mf = ref.current;
    if (!mf) return;
    // teclado virtual some; usamos nossos próprios botões
    mf.mathVirtualKeyboardPolicy = 'manual';
    if (mf.value !== value) mf.value = value;

    const handler = () => onChange(mf.value);
    mf.addEventListener('input', handler);

    if (mathRef) {
      mathRef({
        insert: (latex: string) => { mf.insert(latex); mf.focus(); },
        focus: () => mf.focus(),
      });
    }
    return () => {
      mf.removeEventListener('input', handler);
      if (mathRef) mathRef(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // sincroniza valor externo (ex.: exemplos) sem recriar listeners
  useEffect(() => {
    const mf = ref.current;
    if (mf && mf.value !== value) mf.value = value;
  }, [value]);

  return (
    <math-field
      ref={ref as React.Ref<MathfieldElement>}
      style={{
        fontSize,
        width: '100%',
        padding: '0.6rem 0.8rem',
        borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--border)',
        background: 'var(--bg-3)',
        color: 'var(--text)',
      }}
    />
  );
}
