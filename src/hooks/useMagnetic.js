import { useEffect, useRef } from 'react';

const MAX_OFFSET = 6; // px, matches the approved motion spec
const LERP = 0.15;

/**
 * Pointer-following offset for primary calls to action. Reads its own live
 * position every frame, so it is interruptible, and is skipped entirely for
 * coarse pointers or reduced-motion users.
 */
export default function useMagnetic() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointer.matches || reducedMotion.matches) return undefined;

    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const paint = () => {
      el.style.setProperty('--mag-x', `${currentX.toFixed(2)}px`);
      el.style.setProperty('--mag-y', `${currentY.toFixed(2)}px`);
    };

    const tick = () => {
      frame = 0;
      currentX += (targetX - currentX) * LERP;
      currentY += (targetY - currentY) * LERP;
      paint();

      if (Math.abs(targetX - currentX) > 0.1 || Math.abs(targetY - currentY) > 0.1) {
        frame = requestAnimationFrame(tick);
      }
    };

    const start = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onPointerMove = (event) => {
      const rect = el.getBoundingClientRect();
      const offsetX = event.clientX - (rect.left + rect.width / 2);
      const offsetY = event.clientY - (rect.top + rect.height / 2);
      const distance = Math.hypot(offsetX, offsetY) || 1;
      const reach = Math.max(rect.width, rect.height) / 2 + 24;
      const falloff = Math.min(1, distance / reach);

      targetX = (offsetX / distance) * MAX_OFFSET * falloff;
      targetY = (offsetY / distance) * MAX_OFFSET * falloff;
      el.classList.add('is-magnetic');
      start();
    };

    const release = () => {
      targetX = 0;
      targetY = 0;
      el.classList.remove('is-magnetic');
      start();
    };

    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerleave', release);
    el.addEventListener('blur', release);

    return () => {
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', release);
      el.removeEventListener('blur', release);
      if (frame) cancelAnimationFrame(frame);
      el.classList.remove('is-magnetic');
      el.style.removeProperty('--mag-x');
      el.style.removeProperty('--mag-y');
    };
  }, []);

  return ref;
}
