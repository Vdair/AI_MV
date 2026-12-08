import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BEAT_FRAMES, HEIGHT, WIDTH } from "../config";
import { PaperCutDefs, PaperGrainOverlay } from "../components/PaperCutDefs";

const TENANT_GROUPS = [
  {
    dir: 1, // enters from left
    xCenter: 350,
    personColor: "#334770",
    boxColor: "#B68D5E",
    boxCount: 2,
    heightScale: 1.0,
  },
  {
    dir: -1, // enters from right
    xCenter: 720,
    personColor: "#465B87",
    boxColor: "#C99F6D",
    boxCount: 3,
    heightScale: 0.92,
  },
  {
    dir: 1,
    xCenter: 440,
    personColor: "#2B3C5E",
    boxColor: "#A67C52",
    boxCount: 2,
    heightScale: 1.05,
  },
  {
    dir: -1,
    xCenter: 640,
    personColor: "#546B96",
    boxColor: "#D1AA7A",
    boxCount: 1,
    heightScale: 0.95,
  },
  {
    dir: 1,
    xCenter: 520,
    personColor: "#3A4E7A",
    boxColor: "#BF9567",
    boxCount: 3,
    heightScale: 0.98,
  },
];

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Each beat switches / offsets a tenant & box group
  const activeBeat = Math.floor(frame / BEAT_FRAMES);

  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{ display: "block", backgroundColor: "#0D162B" }}
    >
      <PaperCutDefs idPrefix="s3" />
      <defs>
        <linearGradient id="s3-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0A1224" />
          <stop offset="100%" stopColor="#1B2B4A" />
        </linearGradient>
      </defs>

      <rect width={WIDTH} height={HEIGHT} fill="url(#s3-bg)" />

      {/* Architectural cutaway of a single rental room */}
      <g filter="url(#s3-shadow-deep)">
        {/* Outer wall slab */}
        <rect x={90} y={420} width={900} height={880} rx={10} fill="#182542" />
        {/* Inner room cavity */}
        <rect x={135} y={465} width={810} height={770} rx={4} fill="#243559" />
        {/* Warm ceiling bulb */}
        <line x1={540} y1={465} x2={540} y2={545} stroke="#0E172E" strokeWidth={4} />
        <circle cx={540} cy={555} r={16} fill="#FFD57A" filter="url(#s3-warm-glow)" />
        {/* Small left window */}
        <rect x={190} y={580} width={140} height={190} rx={4} fill="#111C33" />
        <rect x={202} y={592} width={116} height={166} fill="#314873" />
        {/* Right doorframe */}
        <rect x={770} y={760} width={130} height={475} fill="#16223D" />
        {/* Wooden floor */}
        <rect x={135} y={1195} width={810} height={40} fill="#5C4433" />
      </g>

      {/* Alternating tenant & moving box silhouettes per beat */}
      {TENANT_GROUPS.map((group, idx) => {
        const enterFrame = idx * Math.round(BEAT_FRAMES);
        const exitFrame = (idx + 2) * Math.round(BEAT_FRAMES);
        if (frame < enterFrame - 2 || frame > exitFrame + 20) return null;

        const enterProgress = spring({
          frame: Math.max(0, frame - enterFrame),
          fps,
          config: { damping: 15, stiffness: 120 },
        });
        const exitProgress = interpolate(
          frame,
          [exitFrame, exitFrame + 16],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );

        const slideInX = interpolate(enterProgress, [0, 1], [group.dir * -420, 0]);
        const slideOutX = interpolate(exitProgress, [0, 1], [0, group.dir * 420]);
        const opacity = interpolate(exitProgress, [0, 0.85, 1], [1, 0.25, 0]);
        const isCurrent = activeBeat === idx;

        return (
          <g
            key={idx}
            transform={`translate(${group.xCenter + slideInX + slideOutX}, 1195) scale(${group.heightScale})`}
            opacity={opacity * (isCurrent ? 1 : 0.72)}
            filter="url(#s3-shadow-mid)"
          >
            {/* Tenant silhouette */}
            <path
              d="M -38 0 L -30 -165 C -30 -195 30 -195 30 -165 L 38 0 Z"
              fill={group.personColor}
            />
            <circle cx={0} cy={-225} r={34} fill={group.personColor} />

            {/* Moving cardboard boxes stacked beside them */}
            {Array.from({ length: group.boxCount }).map((_, bIdx) => (
              <g
                key={bIdx}
                transform={`translate(${group.dir > 0 ? 68 : -158}, ${-74 * (bIdx + 1)})`}
              >
                <rect
                  width={92}
                  height={70}
                  rx={3}
                  fill={group.boxColor}
                  stroke="#7D5C3B"
                  strokeWidth={2}
                />
                <rect x={34} y={0} width={24} height={18} fill="#DFC39D" opacity={0.7} />
              </g>
            ))}
          </g>
        );
      })}

      {/* Cutaway floor base */}
      <rect
        x={70}
        y={1235}
        width={940}
        height={42}
        rx={6}
        fill="#111A30"
        filter="url(#s3-shadow-deep)"
      />

      <PaperGrainOverlay idPrefix="s3" />
    </svg>
  );
};
