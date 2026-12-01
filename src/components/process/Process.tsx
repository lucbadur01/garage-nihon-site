import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';

type Step = { title: string; text: string };

/**
 * Etapas do atendimento. A linha vermelha cresce com o scroll e cada etapa entra
 * quando a linha chega nela. Tudo preso ao scroll: volta junto se a pessoa sobe.
 */
export default function Process({ steps }: { steps: Step[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 55%'] });
  const line = useSpring(scrollYProgress, { stiffness: 260, damping: 40, mass: 0.4 });

  return (
    <ol ref={ref} className="process__list">
      <span className="process__rail" aria-hidden="true">
        <motion.span className="process__fill" style={{ scaleY: reduce ? scrollYProgress : line }} />
      </span>
      {steps.map((s, i) => (
        <StepItem key={s.title} step={s} index={i} count={steps.length} progress={scrollYProgress} reduce={reduce} />
      ))}
    </ol>
  );
}

function StepItem({
  step,
  index,
  count,
  progress,
  reduce,
}: {
  step: Step;
  index: number;
  count: number;
  progress: ReturnType<typeof useScroll>['scrollYProgress'];
  reduce: boolean;
}) {
  const at = index / Math.max(1, count - 1);
  const from = Math.max(0, at - 0.14);
  const to = Math.min(1, Math.max(at, from + 0.04));
  const opacity = useTransform(progress, [0, from, to, 1], [0.18, 0.18, 1, 1]);
  const x = useTransform(progress, [0, from, to, 1], reduce ? [0, 0, 0, 0] : [-14, -14, 0, 0]);
  const dot = useTransform(progress, [0, from, to, 1], [0, 0, 1, 1]);

  return (
    <motion.li className="process__step" style={{ opacity, x }}>
      <span className="process__marker" aria-hidden="true">
        <motion.span className="process__dot" style={{ opacity: dot }} />
      </span>
      <span className="process__num" aria-hidden="true">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div>
        <h3 className="process__title">{step.title}</h3>
        <p className="process__text">{step.text}</p>
      </div>
    </motion.li>
  );
}
