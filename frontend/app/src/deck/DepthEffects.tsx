'use client';

import { useEffect } from 'react';

const CARDS = '.ways li, .story-list li, .areas section';

/** Tilts cards towards the pointer. Touch screens and people who prefer less motion get still cards. */
export function DepthEffects() {
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    let card: HTMLElement | null = null;
    const move = (e: PointerEvent) => {
      const next = (e.target as Element).closest?.<HTMLElement>(CARDS) ?? null;
      if (card && card !== next) card.style.transform = '';
      card = next;
      if (!card) return;
      const box = card.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5;
      const y = (e.clientY - box.top) / box.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateZ(8px)`;
    };
    document.addEventListener('pointermove', move, { passive: true });
    return () => { document.removeEventListener('pointermove', move); if (card) card.style.transform = ''; };
  }, []);
  return null;
}
