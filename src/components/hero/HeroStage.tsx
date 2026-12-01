import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { FrameLoader, drawFrame, fitCanvas } from '../scrub/frames';

/**
 * Palco do hero. A Ferrari gira com o scroll (sequência de quadros num canvas)
 * e fica na frente de uma palavra gigante que troca entre os serviços.
 *
 * Camadas, de trás para frente:
 *   1. o quadro inteiro do vídeo (estúdio + carro)
 *   2. a palavra
 *   3. o mesmo quadro recortado pela máscara do carro (só o carro), por cima da palavra
 *
 * Para trocar o vídeo: gere novos quadros e máscaras e passe as URLs em `film`.
 */

export type HeroFilm = {
  /** Quadros para telas grandes e para celular (mesma quantidade, mesma ordem). */
  desktop: string[];
  mobile: string[];
  masks: string[];
  width: number;
  height: number;
  /** Primeiro quadro, para aparecer antes do JavaScript (e no movimento reduzido). */
  poster: { desktop: string; mobile: string; mask: string };
  alt: string;
};

type Props = {
  words: string[];
  labels: string[];
  film: HeroFilm;
  tagline: string;
};

const MOBILE_QUERY = '(max-aspect-ratio: 1/1)';

export default function HeroStage({ words, labels, film, tagline }: Props) {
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

  // A cena se aproxima devagar enquanto o carro gira.
  const filmScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1, 1.08]);
  const lineOpacity = useTransform(scrollYProgress, [0, 0.12, 1], [1, 0.6, 0.6]);

  return (
    <section ref={sectionRef} className="hero" aria-labelledby="hero-title">
      <div className="hero__stage">
        <h1 id="hero-title" className="visually-hidden">
          Garage Nihon, Campinas: PPF, vitrificação e insulfilm
        </h1>

        <FilmLayers film={film} progress={scrollYProgress} reduce={reduce} scale={filmScale}>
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
        </FilmLayers>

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

/**
 * Fundo (quadro inteiro), palavras (children) e carro recortado.
 * Antes do JavaScript, as mesmas camadas aparecem como imagens com máscara CSS.
 */
function FilmLayers({
  film,
  progress,
  reduce,
  scale,
  children,
}: {
  film: HeroFilm;
  progress: MotionValue<number>;
  reduce: boolean;
  scale: MotionValue<number>;
  children: React.ReactNode;
}) {
  const bgRef = useRef<HTMLCanvasElement>(null);
  const fgRef = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (reduce) return; // movimento reduzido: fica o primeiro quadro, sem girar
    const bg = bgRef.current;
    const fg = fgRef.current;
    if (!bg || !fg) return;
    const bctx = bg.getContext('2d');
    const fctx = fg.getContext('2d');
    if (!bctx || !fctx) return;

    const mobile = window.matchMedia(MOBILE_QUERY).matches;
    const loader = new FrameLoader({ frames: mobile ? film.mobile : film.desktop, masks: film.masks });
    const maxW = mobile ? 854 : film.width;
    let current = 0;
    let raf = 0;

    const render = () => {
      raf = 0;
      const hit = loader.nearest(current);
      if (!hit) return;
      drawFrame(bctx, hit.img, null, false);
      drawFrame(fctx, hit.img, hit.mask, true);
      setLive(true);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };

    const resize = () => {
      fitCanvas(bg, maxW);
      fitCanvas(fg, maxW);
      schedule();
    };

    loader.onLoad = (i) => {
      if (Math.abs(i - current) <= 2) schedule();
    };
    const unsub = progress.on('change', (p) => {
      const i = Math.round(Math.min(1, Math.max(0, p)) * (loader.count - 1));
      if (i !== current) {
        current = i;
        schedule();
      }
    });

    resize();
    loader.start();
    const ro = new ResizeObserver(resize);
    ro.observe(bg);
    return () => {
      loader.stop();
      unsub();
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [film, progress, reduce]);

  return (
    <>
      <motion.div className="hero__film" style={{ scale }}>
      <picture className="hero__poster" data-hidden={live || undefined}>
        <source media={MOBILE_QUERY} srcSet={film.poster.mobile} />
        <img
          src={film.poster.desktop}
          width={film.width}
          height={film.height}
          alt={film.alt}
          fetchPriority="high"
          decoding="async"
        />
      </picture>
      <canvas ref={bgRef} className="hero__layer" aria-hidden="true" />
      </motion.div>
      {children}
      <motion.div className="hero__film hero__film--car" style={{ scale }}>
      <div
        className="hero__poster hero__poster--car"
        data-hidden={live || undefined}
        style={{
          backgroundImage: `url(${film.poster.desktop})`,
          WebkitMaskImage: `url(${film.poster.mask})`,
          maskImage: `url(${film.poster.mask})`,
        }}
        aria-hidden="true"
      />
      <canvas ref={fgRef} className="hero__layer hero__layer--car" role="img" aria-label={film.alt} />
      </motion.div>
    </>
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
  // Cada palavra ocupa 1/count do scroll. A que sai some antes de a próxima entrar.
  const seg = 1 / count;
  const w = 0.07;
  const start = index * seg;
  const end = (index + 1) * seg;
  const isFirst = index === 0;
  const isLast = index === count - 1;

  // Pontos sempre dentro de [0, 1] e em ordem crescente, com 0 e 1 nas pontas.
  const input: number[] = [];
  const opacityOut: number[] = [];
  const yOut: string[] = [];
  const shift = reduce ? '0%' : '22%';
  const shiftUp = reduce ? '0%' : '-22%';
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
    <motion.span className="hero__word" style={{ opacity, y, ['--chars' as string]: [...word].length }}>
      {word}
    </motion.span>
  );
}
