import { useEffect, useRef } from 'react';
import katex from 'katex';

interface KatexRendererProps {
  formula: string;
  display?: boolean;
  className?: string;
}

export function KatexRenderer({ formula, display = false, className }: KatexRendererProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    try {
      katex.render(formula, ref.current, {
        displayMode: display,
        throwOnError: false,
        trust: false,
        strict: false,
      });
    } catch {
      if (ref.current) ref.current.textContent = formula;
    }
  }, [formula, display]);

  return (
    <span
      ref={ref}
      className={className}
      style={{ display: display ? 'block' : 'inline' }}
    />
  );
}

/** Renders text with inline LaTeX delimited by $...$ */
export function MathText({ children }: { children: string }) {
  const parts = children.split(/(\$[^$]+\$)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('$') && part.endsWith('$')) {
          const formula = part.slice(1, -1);
          return <KatexRenderer key={i} formula={formula} />;
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}
