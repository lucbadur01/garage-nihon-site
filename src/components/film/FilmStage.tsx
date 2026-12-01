import { useLayoutEffect, useRef, useState } from 'react';
import { useReducedMotion, useScroll, useMotionValueEvent } from 'motion/react';
import { FrameLoader } from '../scrub/frames';

/**
 * O filme da Garage Nihon: uma cena só, presa na tela, guiada pelo scroll.
 *
 *   abertura   "GARAGE [Ferrari] NIHON": a Ferrari gira pequena entre as palavras
 *   abre       a janela da Ferrari cresce até a tela inteira; as palavras saem pelas laterais
 *   órbita     a Ferrari gira com o scroll, com "NIHON" gigante atrás do carro
 *   capítulos  PPF, vitrificação e insulfilm sobem por cima com a borda curva;
 *              dentro de cada um, o "antes" vira "depois"
 *
 * Tudo que se move é desenhado em canvas (quadros do vídeo, máscaras, fotos dos capítulos)
 * ou animado só com transform, opacity e clip-path.
 */

export type FilmImg = { d: string; m: string };

export type FilmChapter = {
  id: string;
  label: string;
  word: string;
  title: string[];
  text: string;
  cta: { label: string; href: string };
  effect: 'ppf' | 'vitrificacao' | 'insulfilm';
  before: FilmImg;
  after: FilmImg;
  states: [string, string];
  focusX: number;
  note: string;
};

type Props = {
  ferrari: { desktop: string[]; mobile: string[]; masks: string[]; poster: string; posterMobile: string; alt: string };
  intro: { left: string; right: string; lead: string; cta: { label: string; href: string } };
  orbit: { label: string; title: string[]; text: string; word: string };
  chapters: FilmChapter[];
};

// Pesos de cada trecho (em "telas" de scroll).
const W_HOLD = 0.35;
const W_OPEN = 1.1;
const W_ORBIT = 2.4;
const W_CHAPTER = 2.3;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 4;

export default function FilmStage({ ferrari, intro, orbit, chapters }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const ferrariRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLCanvasElement>(null);
  const fgRef = useRef<HTMLCanvasElement>(null);
  const chRef = useRef<HTMLCanvasElement>(null);
  const leftRef = useRef<HTMLSpanElement>(null);
  const rightRef = useRef<HTMLSpanElement>(null);
  const introFootRef = useRef<HTMLDivElement>(null);
  const bigWordRef = useRef<HTMLSpanElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);

  const reduce = useReducedMotion() ?? false;
  const total = W_HOLD + W_OPEN + W_ORBIT + W_CHAPTER * chapters.length;
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });

  // Estado de interface (legenda ativa, marcador), atualizado só quando muda.
  const [caption, setCaption] = useState(-1); // -1 nenhuma, 0 órbita, 1..n capítulos
  const [afterOn, setAfterOn] = useState(false);
  const [hud, setHud] = useState(0);

  const api = useRef<{ update: (m: number) => void } | null>(null);

  useMotionValueEvent(scrollYProgress, 'change', (p) => api.current?.update(p * total));

  useLayoutEffect(() => {
    const stage = stageRef.current!;
    const bg = bgRef.current!;
    const fg = fgRef.current!;
    const chc = chRef.current!;
    const bctx = bg.getContext('2d')!;
    const fctx = fg.getContext('2d')!;
    const cctx = chc.getContext('2d')!;

    const mobile = window.matchMedia('(max-aspect-ratio: 1/1)').matches;
    const frames = new FrameLoader({ frames: mobile ? ferrari.mobile : ferrari.desktop, masks: ferrari.masks });
    const N = frames.count;

    // Fotos dos capítulos
    const imgs = chapters.map((c) => [c.before, c.after].map((s) => load(mobile ? s.m : s.d)));
    const ready = () => imgs.every((pair) => pair.every((i) => i.complete && i.naturalWidth));

    let W = 0;
    let H = 0;
    let dpr = 1;
    let thumb = { x: 0, y: 0, w: 0, h: 0 };
    let M = 0;
    let idleFrame = 0;
    let lastKey = '';
    let raf = 0;
    let idleRaf = 0;
    let visible = true;

    const bounds = (() => {
      const g = [0, W_HOLD, W_HOLD + W_OPEN, W_HOLD + W_OPEN + W_ORBIT];
      for (let i = 0; i < chapters.length; i++) g.push(g[g.length - 1] + W_CHAPTER);
      return g;
    })();

    const measure = () => {
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      W = stage.clientWidth;
      H = stage.clientHeight;
      for (const c of [bg, fg]) {
        // A Ferrari é um vídeo 1280 px: não precisa de mais resolução que isso.
        c.width = Math.round(Math.min(W * dpr, mobile ? 1100 : 1600));
        c.height = Math.round((c.width * H) / Math.max(1, W));
      }
      chc.width = Math.round(W * dpr);
      chc.height = Math.round(H * dpr);
      const s = stage.getBoundingClientRect();
      const t = thumbRef.current!.getBoundingClientRect();
      thumb = { x: t.left - s.left, y: t.top - s.top, w: t.width, h: t.height };
      lastKey = '';
      schedule();
    };

    // ---- desenho ----

    const coverRect = (iw: number, ih: number, w: number, h: number, fx = 0.5) => {
      const s = Math.max(w / iw, h / ih);
      const dw = iw * s;
      const dh = ih * s;
      return { x: (w - dw) * fx, y: (h - dh) / 2, w: dw, h: dh };
    };

    const drawFerrari = (frame: number, withCar: boolean) => {
      const hit = frames.nearest(frame);
      if (!hit) return;
      const r = coverRect(hit.img.naturalWidth, hit.img.naturalHeight, bg.width, bg.height);
      bctx.drawImage(hit.img, r.x, r.y, r.w, r.h);
      fctx.clearRect(0, 0, fg.width, fg.height);
      if (withCar && hit.mask) {
        fctx.globalCompositeOperation = 'source-over';
        fctx.drawImage(hit.img, r.x, r.y, r.w, r.h);
        fctx.globalCompositeOperation = 'destination-in';
        fctx.drawImage(hit.mask, r.x, r.y, r.w, r.h);
        fctx.globalCompositeOperation = 'source-over';
      }
    };

    const drawChapterImage = (k: number, t: number, x: number, y: number, w: number, h: number) => {
      const [before, after] = imgs[k];
      const ch = chapters[k];
      const r = coverRect(before.naturalWidth, before.naturalHeight, w, h, ch.focusX);
      cctx.drawImage(before, x + r.x, y + r.y, r.w, r.h);
      if (t <= 0) return;
      if (ch.effect === 'ppf' && !reduce) {
        // A película avança da esquerda para a direita; uma faixa de luz vai na frente.
        const edge = x + w * t;
        cctx.save();
        cctx.beginPath();
        cctx.rect(x, y, w * t, h);
        cctx.clip();
        cctx.drawImage(after, x + r.x, y + r.y, r.w, r.h);
        cctx.restore();
        const bw = w * 0.22;
        const g = cctx.createLinearGradient(edge - bw / 2, 0, edge + bw / 2, 0);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.5, `rgba(255,255,255,${0.42 * Math.sin(Math.PI * t)})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        cctx.save();
        cctx.globalCompositeOperation = 'screen';
        cctx.fillStyle = g;
        cctx.fillRect(edge - bw / 2, y, bw, h);
        cctx.restore();
      } else {
        // Vitrificação: o reflexo ganha nitidez e profundidade. Insulfilm: os vidros escurecem.
        const z = ch.effect === 'vitrificacao' && !reduce ? lerp(1.06, 1, t) : 1;
        cctx.save();
        cctx.globalAlpha = t;
        cctx.translate(x + w / 2, y + h / 2);
        cctx.scale(z, z);
        cctx.translate(-(x + w / 2), -(y + h / 2));
        cctx.drawImage(after, x + r.x, y + r.y, r.w, r.h);
        cctx.restore();
      }
    };

    const render = () => {
      raf = 0;
      const g = bounds;
      const open = reduce ? (M > g[1] + W_OPEN * 0.5 ? 1 : 0) : easeInOut(clamp((M - g[1]) / W_OPEN));
      const orbitP = clamp((M - g[2]) / W_ORBIT);

      // 1. janela da Ferrari: do tamanho da miniatura até a tela toda (clip-path)
      const rx = lerp(thumb.x, 0, open);
      const ry = lerp(thumb.y, 0, open);
      const rw = lerp(thumb.w, W, open);
      const rh = lerp(thumb.h, H, open);
      const radius = lerp(10, 0, open);
      ferrariRef.current!.style.clipPath = `inset(${ry.toFixed(1)}px ${(W - rx - rw).toFixed(1)}px ${(H - ry - rh).toFixed(1)}px ${rx.toFixed(1)}px round ${radius.toFixed(1)}px)`;

      // palavras da abertura saem pelas laterais
      const push = W * 0.55 * open;
      leftRef.current!.style.transform = `translate3d(${(-push).toFixed(1)}px,0,0)`;
      rightRef.current!.style.transform = `translate3d(${push.toFixed(1)}px,0,0)`;
      const introO = (1 - clamp(open * 1.6)).toFixed(3);
      leftRef.current!.style.opacity = introO;
      rightRef.current!.style.opacity = introO;
      introFootRef.current!.style.opacity = (1 - clamp(open * 2.5)).toFixed(3);
      shadeRef.current!.style.opacity = open.toFixed(3);

      // 2. quadro da Ferrari: parado em loop curto na abertura, depois preso ao scroll
      let frame = Math.round(orbitP * (N - 1));
      if (M < g[2]) frame = Math.round(lerp(idleFrame, 0, open));

      // "NIHON" gigante atrás do carro durante a órbita
      const wordO = reduce
        ? orbitP > 0.05 && orbitP < 0.95 ? 1 : 0
        : clamp((orbitP - 0.04) / 0.14) * (1 - clamp((orbitP - 0.86) / 0.12));
      bigWordRef.current!.style.opacity = wordO.toFixed(3);
      bigWordRef.current!.style.transform = `translate3d(-50%,-50%,0) scale(${lerp(0.94, 1.04, orbitP).toFixed(4)})`;

      const key = `${frame}|${wordO > 0.01}|${bg.width}`;
      if (key !== lastKey) {
        lastKey = key;
        drawFerrari(frame, wordO > 0.01);
      }

      // 3. capítulos
      cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cctx.clearRect(0, 0, W, H);
      let active = -1;
      let localT = 0;
      let localC = 0;
      if (ready()) {
        for (let k = 0; k < chapters.length; k++) {
          const c = (M - g[3 + k]) / W_CHAPTER;
          if (c <= 0) break;
          active = k;
          localC = clamp(c);
          localT = clamp((c - 0.4) / 0.42);
        }
        if (active >= 0) {
          const c = clamp((M - g[3 + active]) / W_CHAPTER);
          const rise = reduce ? 1 : easeOut(clamp(c / 0.34));
          const fade = reduce ? clamp(c / 0.2) : 1;
          // o que está por baixo: o capítulo anterior, já no "depois"
          if (active > 0 && rise < 1) drawChapterImage(active - 1, 1, 0, 0, W, H);
          // escurece o que está por baixo enquanto o novo sobe
          if (rise < 1 || fade < 1) {
            cctx.fillStyle = `rgba(5,5,5,${(0.62 * (reduce ? fade : rise)).toFixed(3)})`;
            cctx.fillRect(0, 0, W, H);
          }
          const top = H * (1 - rise);
          const curve = (mobile ? 0.1 : 0.16) * H * (1 - rise);
          cctx.save();
          if (rise < 1) {
            cctx.beginPath();
            cctx.moveTo(0, H + 1);
            cctx.lineTo(0, top + curve);
            if (curve > 0.5) cctx.ellipse(W / 2, top + curve, W / 2, curve, 0, Math.PI, 2 * Math.PI);
            else cctx.lineTo(W, top);
            cctx.lineTo(W, H + 1);
            cctx.closePath();
            cctx.shadowColor = 'rgba(0,0,0,0.55)';
            cctx.shadowBlur = mobile ? 24 : 48;
            cctx.shadowOffsetY = mobile ? -8 : -16;
            cctx.fillStyle = '#050505';
            cctx.fill();
            cctx.shadowColor = 'transparent';
            cctx.clip();
          }
          cctx.globalAlpha = fade;
          // a foto sobe um pouco mais devagar que a borda: sensação de profundidade
          drawChapterImage(active, localT, 0, (1 - rise) * H * 0.18, W, H);
          cctx.restore();
        }
      }

      // 4. legenda e marcador
      let cap = -1;
      if (active >= 0 && localC > 0.22) cap = active + 1;
      else if (active < 0 && orbitP > 0.08 && orbitP < 0.96) cap = 0;
      setCaption((p) => (p === cap ? p : cap));
      const on = localT > 0.5;
      setAfterOn((p) => (p === on ? p : on));
      const h = active >= 0 ? active + 1 : 0;
      setHud((p) => (p === h ? p : h));
      if (barRef.current) barRef.current.style.transform = `scaleX(${(active >= 0 ? localC : 0).toFixed(3)})`;
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };

    // Loop curto da miniatura enquanto a pessoa ainda não rolou (como um vídeo tocando).
    const idleLoop = (time: number) => {
      idleRaf = 0;
      if (reduce || !visible) return;
      if (M <= bounds[1] + 0.001) {
        const span = Math.min(30, N - 1);
        const f = Math.floor((time / 1000) * 12) % (2 * span);
        const next = f < span ? f : 2 * span - f;
        if (next !== idleFrame) {
          idleFrame = next;
          schedule();
        }
      }
      idleRaf = requestAnimationFrame(idleLoop);
    };

    api.current = {
      update: (m) => {
        M = m;
        schedule();
      },
    };

    frames.onLoad = () => schedule();
    imgs.flat().forEach((i) => i.addEventListener('load', schedule, { once: true }));
    frames.start();
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !idleRaf) idleRaf = requestAnimationFrame(idleLoop);
    });
    io.observe(stage);
    M = scrollYProgress.get() * total;
    schedule();

    return () => {
      frames.stop();
      ro.disconnect();
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
      if (idleRaf) cancelAnimationFrame(idleRaf);
      api.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  return (
    <section
      ref={sectionRef}
      id="servicos"
      className="film"
      style={{ height: `${(total + 1) * 100}svh` }}
      aria-label="PPF, vitrificação e insulfilm na Garage Nihon"
    >
      <div ref={stageRef} className="film__stage">
        {/* Ferrari: quadro inteiro, palavra gigante e o carro recortado por cima */}
        <div ref={ferrariRef} className="film__ferrari">
          <img className="film__poster" src={ferrari.poster} alt="" aria-hidden="true" />
          <canvas ref={bgRef} className="film__layer" aria-hidden="true" />
          <span ref={bigWordRef} className="film__bigword" aria-hidden="true">
            {orbit.word}
          </span>
          <canvas ref={fgRef} className="film__layer" role="img" aria-label={ferrari.alt} />
        </div>

        <canvas ref={chRef} className="film__chapters" aria-hidden="true" />
        <div ref={shadeRef} className="film__shade" aria-hidden="true" />

        {/* Abertura */}
        <h1 className="film__title">
          <span ref={leftRef} className="film__word">
            {intro.left}
          </span>
          <span ref={thumbRef} className="film__thumb" aria-hidden="true" />
          <span ref={rightRef} className="film__word">
            {intro.right}
          </span>
        </h1>
        <div ref={introFootRef} className="film__intro-foot">
          <p>{intro.lead}</p>
          <a className="btn film__intro-cta" href={intro.cta.href} target="_blank" rel="noopener">
            <span className="roll"><span data-text={intro.cta.label}>{intro.cta.label}</span></span>
          </a>
        </div>

        {/* Legendas */}
        <Caption on={caption === 0} label={orbit.label} title={orbit.title} text={orbit.text} />
        {chapters.map((c, i) => (
          <Caption
            key={c.id}
            id={c.id}
            on={caption === i + 1}
            label={c.label}
            title={c.title}
            text={c.text}
            cta={c.cta}
            states={c.states}
            afterOn={afterOn}
            note={c.note}
          />
        ))}

        <div className="film__hud" data-on={hud > 0 || undefined} aria-hidden="true">
          <b>{String(Math.max(1, hud)).padStart(2, '0')}</b>
          <span>/ {String(chapters.length).padStart(2, '0')}</span>
          <span className="film__bar">
            <i ref={barRef} />
          </span>
        </div>
      </div>
    </section>
  );
}

function Caption({
  id,
  on,
  label,
  title,
  text,
  cta,
  states,
  afterOn,
  note,
}: {
  id?: string;
  on: boolean;
  label: string;
  title: string[];
  text: string;
  cta?: { label: string; href: string };
  states?: [string, string];
  afterOn?: boolean;
  note?: string;
}) {
  return (
    <div className="cap" id={id} data-on={on || undefined} aria-hidden={!on}>
      <p className="cap__label">
        <span className="cap__line">
          <span style={{ ['--i' as string]: 0 }}>{label}</span>
        </span>
      </p>
      <h2 className="cap__title">
        {title.map((l, i) => (
          <span key={l} className="cap__line">
            <span style={{ ['--i' as string]: i + 1 }}>{l}</span>
          </span>
        ))}
      </h2>
      <p className="cap__text" style={{ ['--i' as string]: title.length + 1 }}>
        {text}
      </p>
      {(cta || states) && (
        <div className="cap__foot" style={{ ['--i' as string]: title.length + 2 }}>
          {states && (
            <span className="cap__states">
              <span data-on={!afterOn || undefined}>{states[0]}</span>
              <i aria-hidden="true" />
              <span data-on={afterOn || undefined}>{states[1]}</span>
            </span>
          )}
          {cta && (
            <a className="cap__cta" href={cta.href} target="_blank" rel="noopener" tabIndex={on ? 0 : -1}>
              <span className="roll"><span data-text={cta.label}>{cta.label}</span></span>
            </a>
          )}
          {note && <span className="cap__note">{note}</span>}
        </div>
      )}
    </div>
  );
}

function load(src: string) {
  const i = new Image();
  i.decoding = 'async';
  i.src = src;
  return i;
}
