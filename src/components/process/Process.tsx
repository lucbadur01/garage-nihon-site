import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';

type Step = { title: string; text: string };

/**
 * Etapas do atendimento em cartões empilhados: cada cartão fica preso no topo e,
 * quando os próximos passam por cima, ele diminui e escurece um pouco.
 * Preso ao scroll, então volta junto se a pessoa sobe.
 */
export default function Process({ steps }: { steps: Step[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  return (
    <ol ref={ref} className="stack">
      {steps.map((s, i) => (
        <Card key={s.title} step={s} index={i} count={steps.length} progress={scrollYProgress} reduce={reduce} />
      ))}
    </ol>
  );
}

function Card({
  step,
  index,
  count,
  progress,
  reduce,
}: {
  step: Step;
  index: number;
  count: number;
  progress: MotionValue<number>;
  reduce: boolean;
}) {
  const start = index / count;
  const depth = count - 1 - index; // quantos cartões ainda vão passar por cima
  const scale = useTransform(progress, [0, start, 1], reduce ? [1, 1, 1] : [1, 1, 1 - depth * 0.035]);
  const shade = useTransform(progress, [0, start, 1], [0, 0, Math.min(0.6, depth * 0.14)]);

  return (
    <li className="stack__item" style={{ ['--i' as string]: index }}>
      <motion.article className="stack__card" style={{ scale }}>
        <span className="stack__num" aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
        <div className="stack__body">
          <h3 className="stack__title">{step.title}</h3>
          <p className="stack__text">{step.text}</p>
        </div>
        <motion.span className="stack__shade" style={{ opacity: shade }} aria-hidden="true" />
      </motion.article>
    </li>
  );
}
