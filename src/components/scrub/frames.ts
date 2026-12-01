/**
 * Sequência de quadros controlada pelo scroll.
 * Carrega o primeiro quadro na hora e o resto em segundo plano, do mais espaçado para o mais denso,
 * para o scroll ter cobertura cedo mesmo no 4G. Desenha sempre o quadro carregado mais próximo.
 */
export type FrameSet = {
  /** URLs dos quadros, em ordem. */
  frames: string[];
  /** Máscaras do carro (alfa), uma por quadro, opcionais. */
  masks?: string[];
};

export class FrameLoader {
  private imgs: (HTMLImageElement | null)[];
  private masks: (HTMLImageElement | null)[];
  private cancelled = false;
  onLoad: (i: number) => void = () => {};

  constructor(private set: FrameSet) {
    this.imgs = new Array(set.frames.length).fill(null);
    this.masks = new Array(set.frames.length).fill(null);
  }

  get count() {
    return this.set.frames.length;
  }

  async start() {
    await this.load(0);
    for (const i of progressiveOrder(this.count)) {
      if (this.cancelled) return;
      await this.load(i);
    }
  }

  stop() {
    this.cancelled = true;
  }

  /** Quadro (e máscara) carregados mais próximos de i. */
  nearest(i: number): { img: HTMLImageElement; mask: HTMLImageElement | null } | null {
    const n = this.count;
    for (let d = 0; d < n; d++) {
      for (const j of [i - d, i + d]) {
        if (j < 0 || j >= n) continue;
        const img = this.imgs[j];
        if (img && (!this.set.masks || this.masks[j])) return { img, mask: this.masks[j] };
      }
    }
    return null;
  }

  private async load(i: number) {
    const tasks = [loadImage(this.set.frames[i]).then((img) => (this.imgs[i] = img))];
    if (this.set.masks) tasks.push(loadImage(this.set.masks[i]).then((img) => (this.masks[i] = img)));
    await Promise.all(tasks);
    this.onLoad(i);
  }
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** 0, metade, quartos, oitavos... até cobrir todos os índices. */
function progressiveOrder(n: number) {
  const seen = new Set<number>([0]);
  const order: number[] = [];
  for (let step = 2 ** Math.floor(Math.log2(Math.max(1, n - 1))); step >= 1; step = Math.floor(step / 2)) {
    for (let i = 0; i < n; i += step) {
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    }
    if (step === 1) break;
  }
  return order;
}

/** Desenha o quadro ocupando o canvas inteiro; se houver máscara, só o carro. */
export function drawFrame(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  mask: HTMLImageElement | null,
  useMask: boolean,
) {
  const { width: w, height: h } = ctx.canvas;
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  if (useMask && mask) {
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(mask, 0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }
}

/** Ajusta o tamanho interno do canvas ao tamanho na tela, sem passar da resolução do quadro. */
export function fitCanvas(canvas: HTMLCanvasElement, maxW: number) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.min(Math.round(rect.width * dpr), maxW);
  const h = Math.round((w * rect.height) / Math.max(1, rect.width));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
    return true;
  }
  return false;
}

/** Desenha cobrindo o canvas (como object-fit: cover), centralizado. */
export function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, focusY = 0.5) {
  const { width: cw, height: ch } = ctx.canvas;
  const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
  const w = img.naturalWidth * s;
  const h = img.naturalHeight * s;
  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(img, (cw - w) / 2, (ch - h) * focusY, w, h);
}
