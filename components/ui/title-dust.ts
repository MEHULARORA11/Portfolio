const FORM_SECONDS = 1.5;
const FRONT = 0.45; // Softness of the edge between dust and solid, as a share of half the title.
const RIPPLE_EVERY = 6.5;
const RIPPLE_SECONDS = 2.8;
const RIPPLE_WIDTH = 0.13; // Half width, as a share of the title.

interface Grain {
  x: number;
  y: number;
  size: number;
  alpha: number;
  accent: boolean;
  looseX: number;
  looseY: number;
  phase: number;
}

export interface TitleDustFrame {
  step: number;
  time: number;
  gathered: number;
  /** Whether the title is far enough into view to take shape. */
  arrived: boolean;
  still: boolean;
  pointer: { x: number; y: number; strength: number };
  colors: { near: string; solid: string };
}

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
const smooth = (value: number) => value * value * (3 - 2 * value);

/**
 * Grains sampled from the title's own letters. They stand in wherever the real
 * text is masked out: while it forms, as a ripple passes, and under the cursor.
 */
export function createTitleDust(title: HTMLElement) {
  let grains: Grain[] = [];
  let box = { left: 0, top: 0, width: 0, height: 0 };
  let radius = 0;
  let drift = 0; // How far grains stray from a letter that is already formed.
  let formed = 0;
  let resting = 0;

  const measure = (canvas: HTMLCanvasElement) => {
    const origin = canvas.getBoundingClientRect();
    const rect = title.getBoundingClientRect();
    box = { left: rect.left - origin.left, top: rect.top - origin.top, width: rect.width, height: rect.height };

    const text = title.firstChild;
    const sheet = document.createElement("canvas");
    sheet.width = Math.ceil(box.width);
    sheet.height = Math.ceil(box.height);
    const ink = sheet.getContext("2d", { willReadFrequently: true });
    grains = [];
    if (!(text instanceof Text) || !ink || !sheet.width || !sheet.height) return;

    const style = getComputedStyle(title);
    const fontSize = parseFloat(style.fontSize);
    drift = fontSize * 0.03;
    radius = Math.min(Math.max(fontSize * 0.85, 48), 110);
    ink.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const ascent = ink.measureText("H").fontBoundingBoxAscent;
    // Letter by letter from the laid-out text, so tracking and kerning match exactly.
    const range = document.createRange();
    for (let index = 0; index < text.data.length; index++) {
      range.setStart(text, index);
      range.setEnd(text, index + 1);
      const letter = range.getBoundingClientRect();
      ink.fillText(text.data[index], letter.left - rect.left, letter.top - rect.top + ascent);
    }

    const pixels = ink.getImageData(0, 0, sheet.width, sheet.height).data;
    const gap = Math.min(Math.max(fontSize / 46, 1.5), 4);
    for (let y = gap / 2; y < sheet.height; y += gap) {
      for (let x = gap / 2; x < sheet.width; x += gap) {
        if (pixels[(Math.floor(y) * sheet.width + Math.floor(x)) * 4 + 3] < 128) continue;
        grains.push({
          x: x + (Math.random() - 0.5) * gap * 0.6,
          y: y + (Math.random() - 0.5) * gap * 0.6,
          size: gap * (0.32 + Math.random() * 0.2),
          alpha: 0.55 + Math.random() * 0.45,
          accent: Math.random() < 0.6,
          looseX: (Math.random() - 0.5) * 2,
          looseY: (Math.random() - 0.5) * 2,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }
  };

  const setMask = (layers: string[]) => {
    title.style.maskImage = layers.join(", ");
    title.style.maskComposite = layers.length > 1 ? "intersect" : "";
  };

  const draw = (context: CanvasRenderingContext2D, frame: TitleDustFrame) => {
    const { step, time, gathered, pointer, colors } = frame;
    if (frame.still || !grains.length) {
      formed = 1;
      setMask([]);
      return;
    }
    if (frame.arrived || formed > 0) formed = Math.min(formed + step / FORM_SECONDS, 1);
    if (formed === 1) resting = (resting + step) % RIPPLE_EVERY;

    const layers: string[] = [];
    // The solid edge moves inwards from both ends, the way the side streams flow.
    const front = 1 - smooth(formed) * (1 + FRONT);
    if (formed < 1) {
      const solid = clamp((1 - front - FRONT) / 2) * 100;
      const dust = clamp((1 - front) / 2) * 100;
      const middle = 1 - clamp((0 - front) / FRONT);
      const hole = `rgb(0 0 0 / ${1 - middle})`;
      layers.push(
        formed === 0
          ? "linear-gradient(transparent, transparent)"
          : `linear-gradient(90deg, #000 ${solid}%, ${hole} ${dust}%, ${hole} ${100 - dust}%, #000 ${100 - solid}%)`
      );
    }

    const sweep = (resting - (RIPPLE_EVERY - RIPPLE_SECONDS)) / RIPPLE_SECONDS;
    const rippling = formed === 1 && sweep > 0;
    const strength = 1 - pointer.strength; // The ripple bows out while the cursor is at work.
    const crest = -RIPPLE_WIDTH + sweep * (1 + RIPPLE_WIDTH * 2);
    if (rippling) {
      const at = (offset: number) => `${(crest + offset * RIPPLE_WIDTH) * 100}%`;
      const hole = `rgb(0 0 0 / ${1 - strength})`;
      layers.push(`linear-gradient(90deg, #000 ${at(-1)}, ${hole} ${at(-0.2)}, ${hole} ${at(0.2)}, #000 ${at(1)})`);
    }

    const pointerX = pointer.x - box.left;
    const pointerY = pointer.y - box.top;
    const touching =
      pointer.strength > 0.01 &&
      pointerX > -radius && pointerX < box.width + radius &&
      pointerY > -radius && pointerY < box.height + radius;
    if (touching) {
      const hole = `rgb(0 0 0 / ${1 - pointer.strength})`;
      layers.push(`radial-gradient(circle ${radius}px at ${pointerX}px ${pointerY}px, ${hole} 30%, #000)`);
    }

    setMask(layers);
    if (!layers.length) return;

    for (const grain of grains) {
      const across = grain.x / box.width;
      let x = grain.x;
      let y = grain.y;
      let shown = 0; // How far the real letter has given way here.

      if (formed < 1) {
        const fromMiddle = Math.abs(across - 0.5) * 2;
        const loose = formed === 0 ? 1 : 1 - clamp((fromMiddle - front) / FRONT);
        shown = loose;
        const reach = loose ** 2 * (1 - smooth(formed) * 0.6);
        x += grain.looseX * reach * 30;
        y += grain.looseY * reach * 26;
      }
      if (rippling) {
        const amount = clamp((1 - Math.abs(across - crest) / RIPPLE_WIDTH) / 0.8) * strength;
        shown = Math.max(shown, amount);
        x += grain.looseX * amount * drift;
        y += (grain.looseY - 1 + Math.sin(time * 3 + grain.phase) * 0.5) * drift * amount;
      }
      if (touching) {
        const dx = grain.x - pointerX;
        const dy = grain.y - pointerY;
        const distance = Math.hypot(dx, dy) || 1;
        const amount = clamp((1 - distance / radius) / 0.7) * pointer.strength;
        shown = Math.max(shown, amount);
        const push = amount * drift * (1 + 2.5 * Math.abs(grain.looseX));
        x += (dx / distance) * push + Math.sin(time * 2 + grain.phase) * 0.6 * drift * amount;
        y += (dy / distance) * push + Math.cos(time * 2 + grain.phase) * 0.6 * drift * amount;
      }
      if (shown < 0.02) continue;

      context.globalAlpha = grain.alpha * shown * (0.2 + 0.8 * gathered);
      context.fillStyle = grain.accent ? colors.near : colors.solid;
      context.beginPath();
      context.arc(box.left + x, box.top + y, grain.size, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  };

  return { measure, draw };
}
