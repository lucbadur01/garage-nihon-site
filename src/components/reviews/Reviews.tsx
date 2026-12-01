import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';

type Review = { text: string; name: string };

/**
 * Avaliações reais do Google, uma de cada vez, presas ao scroll.
 * Cada uma ocupa um trecho do scroll; a que sai some antes de a próxima entrar.
 */
export default function Reviews({ reviews }: { reviews: Review[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const i = Math.min(reviews.length - 1, Math.floor(p * reviews.length));
    setActive((prev) => (prev === i ? prev : i));
  });

  return (
    <div ref={ref} className="reviews__track" style={{ height: `${reviews.length * 70 + 30}svh` }}>
      <div className="reviews__stage">
        <p className="reviews__label">Avaliações reais no Google</p>
        <div className="reviews__quotes">
          {reviews.map((r, i) => (
            <Quote key={r.name} review={r} index={i} count={reviews.length} progress={scrollYProgress} reduce={reduce} />
          ))}
        </div>
        <p className="reviews__count" aria-hidden="true">
          <span>{active + 1}</span> / {reviews.length}
        </p>
      </div>
    </div>
  );
}

function Quote({
  review,
  index,
  count,
  progress,
  reduce,
}: {
  review: Review;
  index: number;
  count: number;
  progress: MotionValue<number>;
  reduce: boolean;
}) {
  const seg = 1 / count;
  const w = 0.05;
  const start = index * seg;
  const end = (index + 1) * seg;
  const first = index === 0;
  const last = index === count - 1;
  const input: number[] = [];
  const op: number[] = [];
  const y: string[] = [];
  const d = reduce ? '0rem' : '1.5rem';
  const u = reduce ? '0rem' : '-1.5rem';
  if (first) {
    input.push(0);
    op.push(1);
    y.push('0rem');
  } else {
    input.push(0, start, start + w);
    op.push(0, 0, 1);
    y.push(d, d, '0rem');
  }
  if (last) {
    input.push(1);
    op.push(1);
    y.push('0rem');
  } else {
    input.push(end - w, end, 1);
    op.push(1, 0, 0);
    y.push('0rem', u, u);
  }
  const opacity = useTransform(progress, input, op);
  const ty = useTransform(progress, input, y);
  const pointer = useTransform(opacity, (v) => (v > 0.5 ? 'auto' : 'none'));

  return (
    <motion.figure className="reviews__quote" style={{ opacity, y: ty, pointerEvents: pointer }}>
      <blockquote>
        <p>{review.text}</p>
      </blockquote>
      <figcaption>
        <span className="reviews__name">{review.name}</span>
        <span className="reviews__source">Google</span>
      </figcaption>
    </motion.figure>
  );
}
