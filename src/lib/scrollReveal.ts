export type RevealDirection = 'left' | 'right' | 'up' | 'down' | 'scale';

export interface RevealStyleOptions {
  revealed: boolean;
  direction: RevealDirection;
  distancePx?: number;
  delayMs?: number;
  durationMs?: number;
  reducedMotion?: boolean;
}

/**
 * Computes GPU-composited transform and opacity styles for progressive scroll assembly.
 */
export function getRevealStyle({
  revealed,
  direction,
  distancePx = 68,
  delayMs = 0,
  durationMs = 820,
  reducedMotion = false,
}: RevealStyleOptions) {
  if (reducedMotion) {
    return {
      opacity: 1,
      transform: 'none',
      transition: 'none',
    };
  }

  let hiddenTransform = 'translate3d(0, 36px, 0) scale(0.98)';
  if (direction === 'left') {
    hiddenTransform = `translate3d(-${distancePx}px, 10px, 0) scale(0.985)`;
  } else if (direction === 'right') {
    hiddenTransform = `translate3d(${distancePx}px, 10px, 0) scale(0.975)`;
  } else if (direction === 'down') {
    hiddenTransform = `translate3d(0, -${Math.round(distancePx * 0.6)}px, 0)`;
  } else if (direction === 'scale') {
    hiddenTransform = 'translate3d(0, 24px, 0) scale(0.93)';
  } else {
    hiddenTransform = `translate3d(0, ${Math.round(distancePx * 0.65)}px, 0) scale(0.985)`;
  }

  return {
    opacity: revealed ? 1 : 0,
    transform: revealed ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
    transitionProperty: 'opacity, transform, filter',
    transitionDuration: `${durationMs}ms`,
    transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
    transitionDelay: revealed ? `${delayMs}ms` : '0ms',
    filter: revealed ? 'blur(0px)' : 'blur(2px)',
    willChange: 'opacity, transform',
  };
}

/**
 * Determines whether a previously revealed element has moved completely below
 * the viewport (meaning the user scrolled back above it) so it can reset and
 * assemble again on the next downward scroll.
 */
export function shouldResetRevealBelowViewport(
  rectTop: number,
  viewportHeight: number,
  marginPx = 32
): boolean {
  return rectTop > viewportHeight + marginPx;
}

/**
 * Determines if an element is currently visible within the active trigger band
 * of the viewport.
 */
export function isWithinRevealViewport(
  rectTop: number,
  rectBottom: number,
  viewportHeight: number,
  triggerRatio = 0.92
): boolean {
  return rectTop <= viewportHeight * triggerRatio && rectBottom >= 0;
}
