import { useEffect, useState } from 'react';
import { getDepthAltimeterValue } from '../lib/bakery';

const TICKS = [
  100, 0, -100, -200, -300, -400, -500, -600, -700, -800, -900, -1000, -1100,
  -1200,
];

export function AltimeterGauge() {
  const [depth, setDepth] = useState(100);
  const [offsetPx, setOffsetPx] = useState(0);

  useEffect(() => {
    const update = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setDepth(getDepthAltimeterValue(ratio));
      setOffsetPx(ratio * 420);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <div className="seas-altimeter hidden xl:block" aria-hidden="true">
      {/* Left gauge */}
      <div className="absolute left-7 top-0 bottom-0 flex items-center">
        <div className="relative h-[68vh] w-16 border-l border-[#fff8ef]/20 pl-3 font-mono-tech text-[9px] text-[#fff8ef]/45">
          <div
            className="absolute -left-[2px] top-1/2 h-1 w-1 -translate-y-1/2 bg-[#f5b963]"
            title={`Nivel ${depth}m`}
          />
          <div
            className="flex flex-col gap-9 transition-transform duration-150 ease-out"
            style={{ transform: `translateY(${120 - offsetPx}px)` }}
          >
            {TICKS.map((tick) => (
              <span key={tick} className="block tabular-nums">
                {tick}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Right gauge */}
      <div className="absolute right-7 top-0 bottom-0 flex items-center">
        <div className="relative h-[68vh] w-16 border-r border-[#fff8ef]/20 pr-3 text-right font-mono-tech text-[9px] text-[#fff8ef]/45">
          <div className="absolute -right-[2px] top-1/2 h-1 w-1 -translate-y-1/2 bg-[#f5b963]" />
          <div
            className="flex flex-col gap-9 transition-transform duration-150 ease-out"
            style={{ transform: `translateY(${120 - offsetPx}px)` }}
          >
            {TICKS.map((tick) => (
              <span key={tick} className="block tabular-nums">
                {tick}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
