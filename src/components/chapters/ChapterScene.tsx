import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  type MotionValue,
} from 'motion/react';
import { FrameLoader, drawCover, fitCanvas } from '../scrub/frames';

/**
 * Capítulo de serviço: cena fixa na tela enquanto o scroll mostra o "antes" virando "depois".
 *
 * effect:
 *   ppf          uma faixa de luz atravessa a pintura e deixa a camada protegida para trás
 *   vitrificacao o reflexo sai raso e embaçado e fica nítido e profundo
 *   insulfilm    os vidros escurecem aos poucos
 *
 * `film` (opcional): quadros de vídeo (por exemplo, a Ferrari) que substituem as duas fotos.
 * Com `film`, o scroll avança os quadros e o resto do capítulo continua igual.
 */

export type Img = { src: string; srcSet: string; width: number; height: number };

export type ChapterFilm = { desktop: string[]; mobile: string[] };

type Props = {
  id: string;
  effect: 'ppf' | 'vitrificacao' | 'insulfilm';
  side: 'left' | 'right';
  word: string;
  heading: string;
  body: string[];
  cta: { label: string; href: string };
  before: Img;
  after: Img;
  states: [string, string];
  alt: string;
  note: string;
  focus?: string;
  film?: ChapterFilm;
};

export default function ChapterScene(props: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  // A transformação acontece no miolo do capítulo; antes e depois ficam um tempo parados.
  // Sempre com 0 e 1 nas pontas (o Motion acelera essas animações no navegador e precisa da faixa inteira).
  const t = useTransform(scrollYProgress, [0, 0.12, 0.78, 1], [0, 0, 1, 1]);

  const [after, setAfter] = useState(false);
  useMotionValueEvent(t, 'change', (v) => setAfter(v > 0.5));

  const textY = useTransform(scrollYProgress, [0, 0.12, 1], reduce ? ['0rem', '0rem', '0rem'] : ['2.5rem', '0rem', '0rem']);

  return (
    <section
      ref={ref}
      id={props.id}
      className={`chapter chapter--${props.side}`}
      aria-labelledby={`${props.id}-title`}
    >
      <div className="chapter__stage">
        <figure className="chapter__visual">
          {props.film ? (
            <FilmCanvas film={props.film} progress={t} alt={props.alt} />
          ) : (
            <Layers {...props} t={t} reduce={reduce} />
          )}
          <figcaption className="chapter__caption">
            <span className="chapter__states" aria-live="polite">
              <span data-on={!after || undefined}>{props.states[0]}</span>
              <span className="chapter__arrow" aria-hidden="true" />
              <span data-on={after || undefined}>{props.states[1]}</span>
            </span>
            {!props.film && <span className="chapter__note">{props.note}</span>}
          </figcaption>
        </figure>

        <motion.div className="chapter__text" style={{ y: textY }}>
          <p className="chapter__word" aria-hidden="true" style={{ ['--chars' as string]: [...props.word].length }}>
            {props.word}
          </p>
          <h2 id={`${props.id}-title`} className="chapter__heading">
            <span className="visually-hidden">{props.word}: </span>
            {props.heading}
          </h2>
          {props.body.map((p) => (
            <p key={p} className="chapter__body">
              {p}
            </p>
          ))}
          <a className="chapter__cta" href={props.cta.href} target="_blank" rel="noopener">
            {props.cta.label}
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </a>
        </motion.div>
      </div>
    </section>
  );
}

function Layers({
  effect,
  before,
  after,
  alt,
  focus,
  t,
  reduce,
}: Props & { t: MotionValue<number>; reduce: boolean }) {
  // PPF: o lado protegido avança da esquerda para a direita (só transform).
  const wipe = useTransform(t, [0, 1], ['-100%', '0%']);
  const counter = useTransform(t, [0, 1], ['100%', '0%']);
  const band = useTransform(t, [0, 1], ['0%', '200%']); // a faixa tem metade da largura: 200% dela = largura toda
  const bandOpacity = useTransform(t, [0, 0.06, 0.94, 1], [0, 1, 1, 0]);

  // Vitrificação e insulfilm: o "depois" aparece por opacidade; a cena recua devagar.
  const fade = useTransform(t, [0, 1], [0, 1]);
  const depth = useTransform(t, [0, 1], reduce ? [1, 1] : effect === 'vitrificacao' ? [1.1, 1] : [1, 1.05]);

  const imgStyle = focus ? { objectPosition: focus } : undefined;
  const sizes = '(max-width: 720px) 100vw, 62vw';

  if (effect === 'ppf' && !reduce) {
    return (
      <div className="chapter__layers">
        <img {...img(before)} sizes={sizes} alt="" style={imgStyle} className="chapter__img" />
        <motion.div className="chapter__wipe" style={{ x: wipe }}>
          <motion.div className="chapter__wipe-inner" style={{ x: counter }}>
            <img {...img(after)} sizes={sizes} alt={alt} style={imgStyle} className="chapter__img" />
          </motion.div>
        </motion.div>
        <motion.div className="chapter__band" style={{ x: band, opacity: bandOpacity }} aria-hidden="true" />
      </div>
    );
  }

  return (
    <motion.div className="chapter__layers" style={{ scale: depth }}>
      <img {...img(before)} sizes={sizes} alt="" style={imgStyle} className="chapter__img" />
      <motion.img
        {...img(after)}
        sizes={sizes}
        alt={alt}
        style={{ ...imgStyle, opacity: fade }}
        className="chapter__img"
      />
    </motion.div>
  );
}

function img(i: Img) {
  return { src: i.src, srcSet: i.srcSet, width: i.width, height: i.height, loading: 'lazy' as const, decoding: 'async' as const };
}

function FilmCanvas({ film, progress, alt }: { film: ChapterFilm; progress: MotionValue<number>; alt: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const mobile = window.matchMedia('(max-width: 720px)').matches;
    const loader = new FrameLoader({ frames: mobile ? film.mobile : film.desktop });
    let current = 0;
    let raf = 0;
    const render = () => {
      raf = 0;
      const hit = loader.nearest(current);
      if (hit) drawCover(ctx, hit.img);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };
    loader.onLoad = (i) => Math.abs(i - current) <= 2 && schedule();
    const unsub = progress.on('change', (p) => {
      const i = Math.round(p * (loader.count - 1));
      if (i !== current) {
        current = i;
        schedule();
      }
    });
    const ro = new ResizeObserver(() => {
      fitCanvas(canvas, 1600);
      schedule();
    });
    ro.observe(canvas);
    loader.start();
    return () => {
      loader.stop();
      unsub();
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [film, progress]);
  return <canvas ref={ref} className="chapter__img" role="img" aria-label={alt} />;
}
