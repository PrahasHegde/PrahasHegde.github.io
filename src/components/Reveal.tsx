import { useRef, type CSSProperties, type ElementType, type HTMLAttributes } from 'react';
import { useSeen } from '../lib/motion';

type Props = HTMLAttributes<HTMLElement> & { as?: 'div' | 'li' | 'figure' | 'button'; type?: 'button'; delay?: number };

/** Fades and lifts its content in once, when it scrolls into view. */
export function Reveal({ as = 'div', className = '', delay = 0, style, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);
  const seen = useSeen(ref, '10%');
  const M = as as ElementType;
  return <M ref={ref} className={`reveal ${className}${seen ? ' seen' : ''}`} style={delay ? { ...style, animationDelay: `${delay}s` } as CSSProperties : style} {...rest} />;
}
