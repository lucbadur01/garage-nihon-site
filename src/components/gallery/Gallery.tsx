import { useLayoutEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';

export type GImg = { src: string; srcSet: string; width: number; height: number };
export type GalleryItem = GImg & { caption: string; alt: string };

type Props = {
  compare: { before: GImg; after: GImg; caption: string; alt: [string, string] };
  items: GalleryItem[];
};

export default function Gallery({ compare, items }: Props) {
  return (
    <>
      <BeforeAfter {...compare} />
      <Strip items={items} />
    </>
  );
}

/* ---------- Antes e depois: divisor de arrastar ---------- */

// Projeção de impulso (desaceleração exponencial, como o scroll do sistema).
function project(velocity: number, rate = 0.995) {
  return ((velocity / 1000) * rate) / (1 - rate);
}

function BeforeAfter({
  before,
  after,
  caption,
  alt,
}: {
  before: GImg;
  after: GImg;
  caption: string;
  alt: [string, string];
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const pos = useMotionValue(0.5); // fração mostrando o "antes", da esquerda
  const [value, setValue] = useState(50);
  useMotionValueEvent(pos, 'change', (v) => setValue(Math.round(v * 100)));

  const wipe = useTransform(pos, (v) => `${(v - 1) * 100}%`);
  const counter = useTransform(pos, (v) => `${(1 - v) * 100}%`);
  const handle = useTransform(pos, (v) => `${v * 100}%`);

  const drag = useRef<{ id: number; history: { x: number; t: number }[] } | null>(null);

  const toFraction = (clientX: number) => {
    const r = boxRef.current!.getBoundingClientRect();
    return Math.min(1, Math.max(0, (clientX - r.left) / r.width));
  };

  const springTo = (target: number, velocity = 0, bounce = 0) => {
    const t = Math.min(0.98, Math.max(0.02, target));
    if (reduce) {
      pos.set(t);
      return;
    }
    animate(pos, t, { type: 'spring', bounce, duration: 0.45, velocity });
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const el = boxRef.current!;
    el.setPointerCapture(e.pointerId);
    pos.stop();
    drag.current = { id: e.pointerId, history: [{ x: e.clientX, t: e.timeStamp }] };
    // Toque fora do divisor: vai até o dedo com mola; depois acompanha 1:1.
    springTo(toFraction(e.clientX));
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    pos.stop();
    pos.set(Math.min(0.98, Math.max(0.02, toFraction(e.clientX))));
    d.history.push({ x: e.clientX, t: e.timeStamp });
    if (d.history.length > 6) d.history.shift();
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    const h = d.history;
    const first = h[0];
    const last = h[h.length - 1];
    const dt = Math.max(1, last.t - first.t);
    const width = boxRef.current!.getBoundingClientRect().width;
    const v = ((last.x - first.x) / dt) * 1000; // px/s
    const flick = Math.abs(v) > 600 && last.t - first.t < 160;
    if (!flick) return; // soltou parado: fica onde está
    const target = pos.get() + project(v) / width;
    springTo(target, v / width, 0.2); // quique leve só depois do arremesso
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 0.1 : 0.05;
    let next: number | null = null;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = pos.get() - step;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = pos.get() + step;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = 1;
    if (next !== null) {
      e.preventDefault();
      springTo(next);
    }
  };

  return (
    <figure className="compare">
      <div
        ref={boxRef}
        className="compare__box"
        style={{ aspectRatio: `${after.width} / ${after.height}` }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <img
          className="compare__img"
          src={after.src}
          srcSet={after.srcSet}
          sizes="(max-width: 720px) 100vw, 80vw"
          width={after.width}
          height={after.height}
          alt={alt[1]}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
        <motion.div className="compare__before" style={{ x: wipe }}>
          <motion.div className="compare__before-inner" style={{ x: counter }}>
            <img
              className="compare__img"
              src={before.src}
              srcSet={before.srcSet}
              sizes="(max-width: 720px) 100vw, 80vw"
              width={before.width}
              height={before.height}
              alt={alt[0]}
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </motion.div>
        </motion.div>
        <span className="compare__tag compare__tag--before" aria-hidden="true">
          Antes
        </span>
        <span className="compare__tag compare__tag--after" aria-hidden="true">
          Depois
        </span>
        <motion.div
          className="compare__handle"
          style={{ left: handle }}
          role="slider"
          tabIndex={0}
          aria-label="Comparar antes e depois"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={value}
          aria-valuetext={`${value}% antes`}
          onKeyDown={onKeyDown}
        >
          <span className="compare__grip" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M9 7 4 12l5 5M15 7l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </span>
        </motion.div>
      </div>
      <figcaption className="compare__caption">{caption}</figcaption>
    </figure>
  );
}

/* ---------- Fileira de trabalhos ---------- */

function Strip({ items }: { items: GalleryItem[] }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [distance, setDistance] = useState(0);
  const [pinned, setPinned] = useState(false);

  // No computador, a fileira anda com o scroll vertical. No celular, o dedo arrasta (scroll nativo).
  useLayoutEffect(() => {
    const mq = window.matchMedia('(min-width: 721px)');
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      const on = mq.matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setPinned(on);
      setDistance(on ? Math.max(0, track.scrollWidth - window.innerWidth) : 0);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    mq.addEventListener('change', measure);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      mq.removeEventListener('change', measure);
      window.removeEventListener('resize', measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);

  return (
    <div
      ref={sectionRef}
      className="strip"
      data-pinned={pinned || undefined}
      style={pinned ? { height: `calc(100svh + ${distance}px)` } : undefined}
    >
      <div className="strip__sticky">
        <motion.ul ref={trackRef} className="strip__track" style={pinned ? { x } : undefined}>
          {items.map((it) => (
            <li key={it.src} className="strip__item">
              <img
                src={it.src}
                srcSet={it.srcSet}
                sizes="(max-width: 720px) 80vw, 60svh"
                width={it.width}
                height={it.height}
                alt={it.alt}
                loading="lazy"
                decoding="async"
                draggable={false}
              />
              <span className="strip__caption">{it.caption}</span>
            </li>
          ))}
        </motion.ul>
      </div>
    </div>
  );
}
