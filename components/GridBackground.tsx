'use client';

import { useRef } from 'react';
import { motion, useMotionValue, useMotionTemplate, useAnimationFrame } from 'framer-motion';

const GRID_SIZE = 40;
const SPEED = 0.4;

function GridPattern({
  offsetX,
  offsetY,
  patternId,
}: {
  offsetX: ReturnType<typeof useMotionValue<number>>;
  offsetY: ReturnType<typeof useMotionValue<number>>;
  patternId: string;
}) {
  return (
    <svg className="w-full h-full">
      <defs>
        <motion.pattern
          id={patternId}
          width={GRID_SIZE}
          height={GRID_SIZE}
          patternUnits="userSpaceOnUse"
          x={offsetX}
          y={offsetY}
        >
          <path
            d={`M ${GRID_SIZE} 0 L 0 0 0 ${GRID_SIZE}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="0.5"
          />
        </motion.pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}

export function GridBackground({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(-999);
  const mouseY = useMotionValue(-999);
  const gridOffsetX = useMotionValue(0);
  const gridOffsetY = useMotionValue(0);

  useAnimationFrame(() => {
    gridOffsetX.set((gridOffsetX.get() + SPEED) % GRID_SIZE);
    gridOffsetY.set((gridOffsetY.get() + SPEED) % GRID_SIZE);
  });

  const maskImage = useMotionTemplate`radial-gradient(350px circle at ${mouseX}px ${mouseY}px, black, transparent)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top } = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - left);
    mouseY.set(e.clientY - top);
  };

  const handleMouseLeave = () => {
    mouseX.set(-999);
    mouseY.set(-999);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100"
    >
      {/* Layer 1: dim base grid */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-[0.07] text-slate-400 dark:opacity-[0.04] dark:text-slate-400">
        <GridPattern offsetX={gridOffsetX} offsetY={gridOffsetY} patternId="grid-base" />
      </div>

      {/* Layer 2: bright grid revealed under the cursor */}
      <motion.div
        className="pointer-events-none fixed inset-0 z-0 opacity-40 dark:opacity-50 text-slate-500 dark:text-slate-400"
        style={{ maskImage, WebkitMaskImage: maskImage }}
      >
        <GridPattern offsetX={gridOffsetX} offsetY={gridOffsetY} patternId="grid-highlight" />
      </motion.div>

      {/* Decorative blur spheres */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute right-[-15%] top-[-15%] h-[40%] w-[40%] rounded-full bg-orange-400/10 dark:bg-orange-600/15 blur-[120px]" />
        <div className="absolute right-[5%] top-[-5%] h-[20%] w-[20%] rounded-full bg-indigo-400/15 dark:bg-indigo-600/20 blur-[100px]" />
        <div className="absolute left-[-10%] bottom-[-15%] h-[40%] w-[40%] rounded-full bg-blue-400/10 dark:bg-blue-600/15 blur-[120px]" />
      </div>

      {/* Page content sits above the background */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}
