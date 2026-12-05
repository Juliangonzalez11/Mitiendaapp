'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type React from 'react';

/**
 * Hook reutilizable para sliders con cambio automático, pausa al pasar el cursor
 * y gestos de deslizar en celular.
 */
export function useAutoSlider(count: number, seconds = 5) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const index = count > 0 ? current % count : 0;

  const next = useCallback(() => {
    if (count > 0) setCurrent((p) => (p + 1) % count);
  }, [count]);

  const prev = useCallback(() => {
    if (count > 0) setCurrent((p) => (p - 1 + count) % count);
  }, [count]);

  const goTo = useCallback((i: number) => setCurrent(i), []);

  useEffect(() => {
    if (count <= 1 || paused || seconds <= 0) return;
    const t = setInterval(next, Math.max(2, seconds) * 1000);
    return () => clearInterval(t);
  }, [count, paused, seconds, next]);

  const handlers = {
    onMouseEnter: () => setPaused(true),
    onMouseLeave: () => setPaused(false),
    onTouchStart: (e: React.TouchEvent) => {
      touchStartX.current = e.touches[0].clientX;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (touchStartX.current === null || count <= 1) return;
      const diff = touchStartX.current - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 45) (diff > 0 ? next : prev)();
      touchStartX.current = null;
    },
  };

  return { index, next, prev, goTo, handlers };
}
