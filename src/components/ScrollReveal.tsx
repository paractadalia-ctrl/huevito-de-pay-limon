import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  getRevealStyle,
  isWithinRevealViewport,
  shouldResetRevealBelowViewport,
  type RevealDirection,
} from '../lib/scrollReveal';

interface ScrollRevealProps {
  children: ReactNode;
  from?: RevealDirection;
  delayMs?: number;
  durationMs?: number;
  distance?: number;
  className?: string;
  triggerRatio?: number;
  resetOnExitBelow?: boolean;
}

export function ScrollReveal({
  children,
  from = 'up',
  delayMs = 0,
  durationMs = 820,
  distance = 68,
  className = '',
  triggerRatio = 0.9,
  resetOnExitBelow = true,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const applyMq = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setRevealed(true);
    };
    applyMq();
    mq.addEventListener('change', applyMq);
    return () => mq.removeEventListener('change', applyMq);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion) return;

    const evaluate = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      if (isWithinRevealViewport(rect.top, rect.bottom, vh, triggerRatio)) {
        setRevealed(true);
      } else if (
        resetOnExitBelow &&
        shouldResetRevealBelowViewport(rect.top, vh, 24)
      ) {
        setRevealed(false);
      }
    };

    // Initial evaluation on mount (elements below triggerRatio stay blank until scrolled)
    evaluate();

    const observer = new IntersectionObserver(
      (entries) => {
        const vh = window.innerHeight || 900;
        for (const entry of entries) {
          if (
            entry.isIntersecting ||
            isWithinRevealViewport(
              entry.boundingClientRect.top,
              entry.boundingClientRect.bottom,
              vh,
              triggerRatio
            )
          ) {
            setRevealed(true);
          } else if (
            resetOnExitBelow &&
            shouldResetRevealBelowViewport(entry.boundingClientRect.top, vh, 24)
          ) {
            setRevealed(false);
          }
        }
      },
      {
        threshold: [0, 0.08, 0.2],
        rootMargin: '0px 0px -8% 0px',
      }
    );

    observer.observe(el);

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        evaluate();
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reducedMotion, resetOnExitBelow, triggerRatio]);

  const style = getRevealStyle({
    revealed,
    direction: from,
    distancePx: distance,
    delayMs,
    durationMs,
    reducedMotion,
  });

  return (
    <div
      ref={ref}
      data-reveal-dir={from}
      data-revealed={revealed ? 'true' : 'false'}
      style={style}
      className={className}
    >
      {children}
    </div>
  );
}
