import React, { useEffect, useState } from 'react';
import { ZeelaEmblem } from './ZeelaEmblem';

interface IntroSplashProps {
  onComplete: () => void;
  reducedMotion: boolean;
  brandName?: string;
}

export const IntroSplash: React.FC<IntroSplashProps> = ({
  onComplete,
  reducedMotion,
  brandName = 'Sajid Academy',
}) => {
  const [exiting, setExiting] = useState(false);

  const triggerExit = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(onComplete, reducedMotion ? 40 : 280);
  };

  useEffect(() => {
    const duration = reducedMotion ? 320 : 1900;
    const timer = window.setTimeout(triggerExit, duration);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        triggerExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#060F20] px-6 text-[#F2F5FC] transition-opacity duration-300 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      role="dialog"
      aria-label={`${brandName} Preview Launch`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute left-1/2 top-1/2 h-[380px] w-[660px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#579DFF]/10 blur-[110px]" />
        <div className="absolute left-1/2 top-[56%] h-[160px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#EDCA89]/8 blur-[80px]" />
      </div>

      <div className="relative flex flex-col items-center text-center">
        <ZeelaEmblem className="mb-5 h-16 w-16 text-[#EDCA89]" />
        <h1 className="font-editorial text-4xl font-normal tracking-[0.18em] text-[#F2F5FC] sm:text-5xl">
          {brandName}
        </h1>
        <p className="mt-2 font-mono-tabular text-[11px] uppercase tracking-[0.24em] text-[#EDCA89]">
          Teacher Preview · Demo Sample Data
        </p>
        <div className="mt-6 h-px w-44 overflow-hidden bg-[#223451]">
          <div className="h-full w-full origin-left animate-[zeela-progress_1.8s_cubic-bezier(0.16,1,0.3,1)_forwards] bg-gradient-to-r from-[#579DFF] via-[#EDCA89] to-[#8EB8FF]" />
        </div>
      </div>

      <button
        type="button"
        onClick={triggerExit}
        className="mt-10 rounded-lg border border-[#223451] bg-[#0C192E]/85 px-4 py-2 text-xs font-medium text-[#99ACC8] transition-colors hover:border-[#EDCA89]/60 hover:text-[#F2F5FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#579DFF]"
      >
        Skip Intro
      </button>
    </div>
  );
};
