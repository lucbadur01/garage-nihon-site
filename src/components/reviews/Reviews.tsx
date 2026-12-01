import { useRef, useState } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';

type Review = { text: string; name: string };

/**
 * Avaliações reais do Google, uma de cada vez, presas ao scroll.
 * Dentro de cada uma, as palavras acendem conforme a pessoa rola, como se fossem lidas em voz alta.
 */
export default function Reviews({ reviews }: { reviews: Review[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const quotesRef = useRef<(HTMLElement | null)[]>([]);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [active, setActive] = useState(0);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const n = reviews.length;
    const i = Math.min(n - 1, Math.floor(p * n));
    setActive((prev) => (prev === i ? prev : i));
    // progresso local de leitura da avaliação ativa (0 → 1)
    const local = Math.min(1, Math.max(0, (p * n - i) / 0.75));
    quotesRef.current.forEach((el, k) => {
      if (!el) return;
      el.style.setProperty('--q', k < i ? '1' : k > i ? '0' : reduce ? '1' : local.toFixed(3));
    });
  });

  return (
    <div ref={ref} className="reviews__track" style={{ height: `${reviews.length * 85 + 30}svh` }}>
      <div className="reviews__stage">
        <p className="reviews__label">Avaliações reais no Google</p>
        <div className="reviews__quotes">
          {reviews.map((r, k) => {
            const words = r.text.split(/\s+/);
            return (
              <figure
                key={r.name}
                ref={(el) => {
                  quotesRef.current[k] = el;
                }}
                className="reviews__quote"
                data-on={k === active || undefined}
                style={{ ['--n' as string]: words.length, ['--q' as string]: k === 0 ? 0 : 0 }}
              >
                <blockquote>
                  <p aria-label={r.text}>
                    {words.map((w, i) => (
                      <span key={i} className="rw" style={{ ['--i' as string]: i }} aria-hidden="true">
                        {w}{' '}
                      </span>
                    ))}
                  </p>
                </blockquote>
                <figcaption>
                  <span className="reviews__name">{r.name}</span>
                  <span className="reviews__source">Google</span>
                </figcaption>
              </figure>
            );
          })}
        </div>
        <p className="reviews__count" aria-hidden="true">
          <span>{active + 1}</span> / {reviews.length}
        </p>
      </div>
    </div>
  );
}
