import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';

/**
 * Palco do hero. O carro fica na frente de uma palavra gigante que troca com o scroll.
 *
 * Hoje o carro é uma foto recortada (`media.type === 'image'`).
 * Para trocar por uma sequência de quadros de vídeo (carro girando), passe
 * `media = { type: 'frames', frames: [...urls], width, height, alt }`: o mesmo palco desenha
 * os quadros num canvas, com o quadro escolhido pelo scroll. Nada mais na seção muda.
 */

export type HeroMedia =
  | {
      type: 'image';
      src: string;
      srcSet: string;
      sizes: string;
      width: number;
      height: number;
      alt: string;
    }
  | {
      type: 'frames';
      frames: string[];
      width: number;
      height: number;
      alt: string;
    };

type Props = {
  words: string[];
  labels: string[];
  media: HeroMedia;
  tagline: string;
};

export default function HeroStage({ words, labels, media, tagline }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const i = Math.min(words.length - 1, Math.max(0, Math.floor(p * words.length)));
    setActive((prev) => (prev === i ? prev : i));
  });

  // O carro chega mais perto do visitante ao longo do hero.
  const carScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1, 1.14]);
  const carY = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['0%', '3%']);
  const lineOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0.55]);

  return (
    <section ref={sectionRef} className="hero" aria-labelledby="hero-title">
      <div className="hero__stage">
        <h1 id="hero-title" className="visually-hidden">
          Garage Nihon, Campinas: PPF, vitrificação e insulfilm
        </h1>

        <div className="hero__words" aria-hidden="true">
          {words.map((word, i) => (
            <HeroWord
              key={word}
              word={word}
              index={i}
              count={words.length}
              progress={scrollYProgress}
              reduce={reduce}
            />
          ))}
        </div>

        <motion.div
          className="hero__car"
          style={{ scale: carScale, y: carY, aspectRatio: `${media.width} / ${media.height}` }}
        >
          {media.type === 'image' ? (
            <img
              src={media.src}
              srcSet={media.srcSet}
              sizes={media.sizes}
              width={media.width}
              height={media.height}
              alt={media.alt}
              fetchPriority="high"
              decoding="async"
              draggable={false}
            />
          ) : (
            <FrameCanvas media={media} progress={scrollYProgress} />
          )}
        </motion.div>

        <motion.p className="hero__tagline" style={{ opacity: lineOpacity }}>
          {tagline}
        </motion.p>

        <ol className="hero__index" aria-label="Serviços">
          {words.map((word, i) => (
            <li key={word} aria-current={i === active ? 'step' : undefined}>
              {labels[i] ?? word}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function HeroWord({
  word,
  index,
  count,
  progress,
  reduce,
}: {
  word: string;
  index: number;
  count: number;
  progress: MotionValue<number>;
  reduce: boolean;
}) {
  // Cada palavra ocupa 1/count do scroll. A troca acontece numa janela curta na fronteira.
  const seg = 1 / count;
  const w = 0.07;
  const start = index * seg;
  const end = (index + 1) * seg;
  const isFirst = index === 0;
  const isLast = index === count - 1;

  // Pontos sempre dentro de [0, 1] e em ordem crescente.
  const input: number[] = [];
  const opacityOut: number[] = [];
  const yOut: string[] = [];
  const shift = reduce ? '0%' : '22%';
  const shiftUp = reduce ? '0%' : '-22%';
  // Sempre com 0 e 1 nas pontas, para a palavra não reaparecer fora da sua vez.
  if (isFirst) {
    input.push(0);
    opacityOut.push(1);
    yOut.push('0%');
  } else {
    input.push(0, start, start + w);
    opacityOut.push(0, 0, 1);
    yOut.push(shift, shift, '0%');
  }
  if (isLast) {
    input.push(1);
    opacityOut.push(1);
    yOut.push('0%');
  } else {
    input.push(end - w, end, 1);
    opacityOut.push(1, 0, 0);
    yOut.push('0%', shiftUp, shiftUp);
  }

  const opacity = useTransform(progress, input, opacityOut);
  const y = useTransform(progress, input, yOut);

  return (
    <motion.span
      className="hero__word"
      style={{ opacity, y, ['--chars' as string]: [...word].length }}
    >
      {word}
    </motion.span>
  );
}

function FrameCanvas({
  media,
  progress,
}: {
  media: Extract<HeroMedia, { type: 'frames' }>;
  progress: MotionValue<number>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const images = useRef<(HTMLImageElement | null)[]>([]);
  const current = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const total = media.frames.length;
    images.current = new Array(total).fill(null);

    const draw = (i: number) => {
      // Desenha o quadro carregado mais próximo do pedido.
      let img: HTMLImageElement | null = null;
      for (let d = 0; d < total && !img; d++) {
        img = images.current[i - d] ?? images.current[i + d] ?? null;
      }
      if (!img) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      draw(current.current);
    };

    const load = (i: number) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = media.frames[i];
        img.onload = () => {
          images.current[i] = img;
          if (Math.abs(i - current.current) <= 1) draw(current.current);
          resolve();
        };
        img.onerror = () => resolve();
      });

    let cancelled = false;
    // Primeiro quadro na hora; o resto em segundo plano, intercalado, para o scroll ter cobertura cedo.
    (async () => {
      await load(0);
      const order: number[] = [];
      for (let step = Math.ceil(total / 2); step >= 1; step = Math.floor(step / 2)) {
        for (let i = 0; i < total; i += step) if (!order.includes(i) && i !== 0) order.push(i);
        if (step === 1) break;
      }
      for (const i of order) {
        if (cancelled) return;
        await load(i);
      }
    })();

    const unsub = progress.on('change', (p) => {
      const i = Math.round(p * (total - 1));
      if (i !== current.current) {
        current.current = i;
        requestAnimationFrame(() => draw(i));
      }
    });

    resize();
    window.addEventListener('resize', resize);
    return () => {
      cancelled = true;
      unsub();
      window.removeEventListener('resize', resize);
    };
  }, [media, progress]);

  return <canvas ref={canvasRef} role="img" aria-label={media.alt} />;
}
