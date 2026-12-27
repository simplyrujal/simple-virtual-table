import type { RowKey } from "./types";

export interface DetailHeight {
  height: number;
  /** The panel has not been measured yet. */
  estimated: boolean;
}

export interface ShownHeights {
  heights: ReadonlyMap<RowKey, number>;
  /** Rows that are closed but still sliding shut. */
  closing: readonly RowKey[];
}

export interface HeightAnimator {
  update: (targets: ReadonlyMap<RowKey, DetailHeight>, animated: boolean) => void;
  stop: () => void;
}

interface Tween {
  from: number;
  to: number;
  startedAt: number;
}

const DURATION = 220;
const MAX_ANIMATED_ROWS = 20;

const easeOut = (progress: number): number => 1 - (1 - progress) ** 3;

const prefersReducedMotion = (): boolean =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const createHeightAnimator = (
  onChange: (shown: ShownHeights) => void,
): HeightAnimator => {
  const heights = new Map<RowKey, number>();
  const tweens = new Map<RowKey, Tween>();
  let targets: ReadonlyMap<RowKey, DetailHeight> | null = null;
  let closing: readonly RowKey[] = [];
  let frame = 0;

  const publish = () => {
    const next = [...heights.keys()].filter((key) => !targets?.has(key));
    if (next.join() !== closing.join()) closing = next;
    onChange({ heights: new Map(heights), closing });
  };

  const settle = (key: RowKey, height: number) => {
    tweens.delete(key);
    if (targets?.has(key)) heights.set(key, height);
    else heights.delete(key);
  };

  const step = (now: number) => {
    tweens.forEach(({ from, to, startedAt }, key) => {
      const progress = Math.min(1, Math.max(0, now - startedAt) / DURATION);
      if (progress === 1) settle(key, to);
      else heights.set(key, from + (to - from) * easeOut(progress));
    });
    frame = tweens.size > 0 ? requestAnimationFrame(step) : 0;
    publish();
  };

  const findChanges = (
    previous: ReadonlyMap<RowKey, DetailHeight>,
    next: ReadonlyMap<RowKey, DetailHeight>,
  ): RowKey[] => {
    const changed = [...next.keys()].filter(
      (key) => previous.get(key)?.height !== next.get(key)?.height,
    );
    const closed = [...previous.keys()].filter((key) => !next.has(key));
    return [...changed, ...closed];
  };

  return {
    update: (next, animated) => {
      const previous = targets;
      targets = next;
      const changes = findChanges(previous ?? new Map(), next);
      if (changes.length === 0) return;

      const canAnimate =
        previous !== null &&
        animated &&
        changes.length <= MAX_ANIMATED_ROWS &&
        !prefersReducedMotion();

      for (const key of changes) {
        const to = next.get(key)?.height ?? 0;
        const wasMeasuredLate = previous?.get(key)?.estimated && !tweens.has(key);
        if (!canAnimate || wasMeasuredLate) {
          settle(key, to);
          continue;
        }
        const from = heights.get(key) ?? 0;
        heights.set(key, from);
        tweens.set(key, { from, to, startedAt: performance.now() });
      }
      if (tweens.size > 0 && frame === 0) frame = requestAnimationFrame(step);
      publish();
    },
    stop: () => {
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
};
