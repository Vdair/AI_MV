import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { BEAT_FRAMES, HEIGHT, WIDTH } from "../config";
import { PaperCutDefs, PaperGrainOverlay } from "../components/PaperCutDefs";

const DEPTH_RINGS = [
  { color: "#0B162E", scale: 1.05, hole: 390 },
  { color: "#102042", scale: 0.92, hole: 320 },
  { color: "#162C57", scale: 0.80, hole: 260 },
  { color: "#1C376B", scale: 0.68, hole: 210 },
  { color: "#234380", scale: 0.56, hole: 165 },
  { color: "#2A5094", scale: 0.44, hole: 125 },
];

export const Scene7: React.FC = () => {
  const frame = useCurrentFrame();

  const halfBeat = BEAT_FRAMES / 2;
  const layerProgress = frame / halfBeat;

  // Key plummets vertically from top hand into the concentric abyss
  const keyY = interpolate(frame, [0, 90], [260, 1460], {
    extrapolateRight: "clamp",
  });
  const keyScale = interpolate(frame, [0, 90], [1.15, 0.42], {
    extrapolateRight: "clamp",
  });
  const keyRot = interpolate(frame, [0, 90], [-12, 34], {
    extrapolateRight: "clamp",
  });

  // Hand opens slightly as key slips
  const handFade = interpolate(frame, [0, 26], [1, 0.25], {
    extrapolateRight: "clamp",
  });

  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{ display: "block", backgroundColor: "#040917" }}
    >
      <PaperCutDefs idPrefix="s7" />
      <rect width={WIDTH} height={HEIGHT} fill="#040917" />

      {/* Concentric top-down deep-blue building paper cutouts rushing past */}
      {DEPTH_RINGS.map((ring, idx) => {
        // Each layer zooms past every half-beat
        const passed = Math.max(0, layerProgress - idx);
        const zoom = ring.scale + passed * 0.24;
        const opacity = interpolate(zoom, [0.4, 1.45, 1.9], [0.95, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        const cx = WIDTH / 2;
        const cy = HEIGHT * 0.56;
        const h = ring.hole;

        return (
          <g
            key={idx}
            transform={`translate(${cx}, ${cy}) scale(${zoom}) translate(${-cx}, ${-cy})`}
            opacity={opacity}
            filter="url(#s7-shadow-deep)"
          >
            {/* Outer building ring with central shaft cutout */}
            <path
              d={`M 0 0 H ${WIDTH} V ${HEIGHT} H 0 Z M ${cx - h} ${cy - h * 1.35} H ${cx + h} V ${cy + h * 1.35} H ${cx - h} Z`}
              fill={ring.color}
              fillRule="evenodd"
            />
          </g>
        );
      })}

      {/* Open hand silhouette at top releasing the key */}
      <g transform="translate(540, 150)" opacity={handFade} filter="url(#s7-shadow-mid)">
        <path
          d="M -65 -140 L -45 -20 C -40 10 -15 20 0 15 C 18 22 45 10 52 -20 L 68 -140 Z"
          fill="#1B2A4A"
        />
      </g>

      {/* Plummeting paper-cut brass key */}
      <g
        transform={`translate(540, ${keyY}) rotate(${keyRot}) scale(${keyScale})`}
        filter="url(#s7-shadow-deep)"
      >
        {/* Key bow (ring) */}
        <circle cx={0} cy={-48} r={34} fill="none" stroke="#E0B660" strokeWidth={16} />
        {/* Key shaft */}
        <rect x={-9} y={-20} width={18} height={115} rx={4} fill="#E0B660" />
        {/* Key teeth */}
        <rect x={9} y={52} width={24} height={14} rx={2} fill="#E0B660" />
        <rect x={9} y={76} width={18} height={14} rx={2} fill="#E0B660" />
      </g>

      <PaperGrainOverlay idPrefix="s7" />
    </svg>
  );
};
