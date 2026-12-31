import { useLayoutEffect, useRef, type ReactNode, type PointerEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Memakai gsap.from: konten tetap terlihat bila animasi tidak berjalan.
export function useAnim<T extends HTMLElement>(run: (el: T) => void, key = '') {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    if (reduced() || !ref.current) return;
    const ctx = gsap.context(() => run(ref.current!), ref.current);
    return () => ctx.revert();
  }, [key]);
  return ref;
}
export const Words = ({ text }: { text: string }) => <>{text.split(' ').map((w, i) => <span key={i}><span className="word inline-block">{w}</span>{' '}</span>)}</>;

export function ScrollTitle({ text }: { text: string }) {
  const ref = useAnim<HTMLHeadingElement>((el) => { gsap.from(el.querySelectorAll('.word'), { y: 18, opacity: 0, stagger: 0.07, duration: 0.5, scrollTrigger: { trigger: el, start: 'top 90%', once: true } }); });
  return <h2 ref={ref} className="text-3xl font-bold"><Words text={text} /></h2>;
}
export function Magnetic({ children }: { children: ReactNode }) {
  const move = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType !== 'mouse' || reduced()) return;
    const r = e.currentTarget.getBoundingClientRect();
    gsap.to(e.currentTarget, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.3 });
  };
  return <span className="inline-block" onPointerMove={move} onPointerLeave={(e) => gsap.to(e.currentTarget, { x: 0, y: 0 })}>{children}</span>;
}
export function Spotlight({ children }: { children: ReactNode }) {
  return <article className="glass spot p-6" onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`); e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`); }}>{children}</article>;
}
export function Page({ id, children }: { id: string; children: ReactNode }) {
  const ref = useAnim<HTMLDivElement>((el) => { gsap.from(el, { opacity: 0, y: 12, duration: 0.35, clearProps: 'all' }); }, id);
  return <div ref={ref}>{children}</div>;
}
