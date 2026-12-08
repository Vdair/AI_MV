import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { HEIGHT, WIDTH } from "../config";
import { PaperCutDefs, PaperGrainOverlay } from "../components/PaperCutDefs";

const SHARDS = [
  { angle: -155, dist: 580, rot: -65, w: 120, h: 95, color: "#B88E5E", isContract: false },
  { angle: -120, dist: 640, rot: 45, w: 95, h: 130, color: "#EDE2CC", isContract: true },
  { angle: -75, dist: 620, rot: -35, w: 130, h: 90, color: "#C99F6D", isContract: false },
  { angle: -30, dist: 590, rot: 70, w: 90, h: 125, color: "#F2E9D8", isContract: true },
  { angle: 15, dist: 610, rot: -50, w: 115, h: 85, color: "#A87E52", isContract: false },
  { angle: 55, dist: 650, rot: 40, w: 100, h: 135, color: "#EAE0CA", isContract: true },
  { angle: 105, dist: 600, rot: -80, w: 125, h: 95, color: "#BF9567", isContract: false },
  { angle: 145, dist: 630, rot: 55, w: 90, h: 120, color: "#F5ECD8", isContract: true },
  { angle: 175, dist: 560, rot: -25, w: 110, h: 80, color: "#9C7348", isContract: false },
];

export const BURST_FRAME = 14;

export const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const burstSpring = spring({
    frame: Math.max(0, frame - BURST_FRAME),
    fps,
    config: { damping: 12, stiffness: 150, mass: 0.85 },
  });

  // Slight compression right before the heavy hit
  const preCharge = interpolate(frame, [0, BURST_FRAME], [1, 0.94], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const lightRadius = interpolate(burstSpring, [0, 1], [60, 780]);
  const herScale = interpolate(burstSpring, [0, 1], [0.78, 1.05]);
  const cx = WIDTH / 2;
  const cy = HEIGHT * 0.48;

  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{ display: "block", backgroundColor: "#12101B" }}
    >
      <PaperCutDefs idPrefix="s4" />
      <defs>
        <radialGradient id="s4-gold-burst" cx="50%" cy="48%" r="60%">
          <stop offset="0%" stopColor="#FFF8E1" />
          <stop offset="35%" stopColor="#FFD166" />
          <stop offset="72%" stopColor="#E67E22" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#1A1423" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width={WIDTH} height={HEIGHT} fill="#141120" />

      {/* Warm golden light pouring out from center fractures */}
      <circle
        cx={cx}
        cy={cy}
        r={lightRadius}
        fill="url(#s4-gold-burst)"
        opacity={interpolate(burstSpring, [0, 0.2, 1], [0.15, 0.95, 1])}
        filter="url(#s4-warm-glow)"
      />

      {/* Radial paper rays */}
      <g
        transform={`translate(${cx}, ${cy}) scale(${interpolate(burstSpring, [0, 1], [0.2, 1.15])})`}
        opacity={interpolate(burstSpring, [0, 0.3, 1], [0, 0.55, 0.32])}
      >
        {Array.from({ length: 12 }).map((_, idx) => {
          const deg = idx * 30;
          return (
            <polygon
              key={idx}
              points="0,0 -42,-980 42,-980"
              fill="#FFE599"
              transform={`rotate(${deg})`}
            />
          );
        })}
      </g>

      {/* Her silhouette standing in the radiant center */}
      <g
        transform={`translate(${cx}, ${cy + 140}) scale(${herScale})`}
        opacity={interpolate(burstSpring, [0, 0.25, 1], [0, 0.9, 1])}
        filter="url(#s4-shadow-deep)"
      >
        {/* Flowing dress / coat paper cutout */}
        <path
          d="M -28 -195 C -22 -215 22 -215 28 -195 L 58 20 C 20 32 -20 32 -58 20 Z"
          fill="#2B1D2E"
        />
        {/* Head & hair silhouette */}
        <circle cx={0} cy={-245} r={34} fill="#2B1D2E" />
        <path
          d="M -36 -250 C -40 -290 38 -295 36 -240 C 44 -210 38 -175 24 -170 L -24 -175 C -38 -185 -40 -220 -36 -250 Z"
          fill="#2B1D2E"
        />
      </g>

      {/* Exploding cardboard boxes and paper rental contracts */}
      <g transform={`translate(${cx}, ${cy}) scale(${frame < BURST_FRAME ? preCharge : 1})`}>
        {SHARDS.map((s, idx) => {
          const rad = (s.angle * Math.PI) / 180;
          const x = Math.cos(rad) * s.dist * burstSpring;
          const y = Math.sin(rad) * s.dist * burstSpring;
          const rot = s.rot * burstSpring;
          const opacity = interpolate(burstSpring, [0, 0.85, 1], [1, 0.9, 0.72]);

          return (
            <g
              key={idx}
              transform={`translate(${x}, ${y}) rotate(${rot})`}
              opacity={opacity}
              filter="url(#s4-shadow-deep)"
            >
              <rect
                x={-s.w / 2}
                y={-s.h / 2}
                width={s.w}
                height={s.h}
                rx={4}
                fill={s.color}
              />
              {s.isContract ? (
                <g opacity={0.45}>
                  <line x1={-s.w * 0.3} y1={-25} x2={s.w * 0.3} y2={-25} stroke="#7A6552" strokeWidth={4} />
                  <line x1={-s.w * 0.3} y1={0} x2={s.w * 0.25} y2={0} stroke="#7A6552" strokeWidth={4} />
                  <line x1={-s.w * 0.3} y1={25} x2={s.w * 0.15} y2={25} stroke="#7A6552" strokeWidth={4} />
                </g>
              ) : (
                <rect x={-14} y={-s.h / 2} width={28} height={22} fill="#DFC39D" opacity={0.7} />
              )}
            </g>
          );
        })}
      </g>

      <PaperGrainOverlay idPrefix="s4" />
    </svg>
  );
};
