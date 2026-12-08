import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { BEAT_FRAMES, HEIGHT, WIDTH } from "../config";
import { PaperCutDefs, PaperGrainOverlay } from "../components/PaperCutDefs";

export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();

  // Heavy beat breathing for desk lamp
  const beatPhase = (frame % BEAT_FRAMES) / BEAT_FRAMES;
  const lampBreath = 0.72 + 0.28 * Math.sin(beatPhase * Math.PI * 2 - Math.PI / 2);

  // Half-beat rain streaks
  const halfBeat = BEAT_FRAMES / 2;
  const rainCycle = (frame % halfBeat) / halfBeat;

  // Storm wave undulation outside window
  const wave1X = Math.sin(frame * 0.06) * 28;
  const wave2X = Math.cos(frame * 0.05) * 34;

  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{ display: "block", backgroundColor: "#081226" }}
    >
      <PaperCutDefs idPrefix="s2" />
      <defs>
        <linearGradient id="s2-storm-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#070E20" />
          <stop offset="100%" stopColor="#14274E" />
        </linearGradient>
        <radialGradient id="s2-lamp-glow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#FFF5D6" stopOpacity="0.95" />
          <stop offset="40%" stopColor="#FFC857" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#E07A22" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Outside storm sky */}
      <rect width={WIDTH} height={HEIGHT} fill="url(#s2-storm-sky)" />

      {/* Slanted rain streaks falling on half-beats */}
      <g opacity={0.55}>
        {Array.from({ length: 24 }).map((_, i) => {
          const baseX = (i * 97) % (WIDTH + 200) - 100;
          const baseY = ((i * 173 + rainCycle * 460 + frame * 16) % (HEIGHT + 200)) - 150;
          return (
            <line
              key={i}
              x1={baseX}
              y1={baseY}
              x2={baseX - 28}
              y2={baseY + 85}
              stroke="#7EA3DC"
              strokeWidth={i % 3 === 0 ? 3 : 2}
              strokeLinecap="round"
              opacity={0.4 + (i % 4) * 0.12}
            />
          );
        })}
      </g>

      {/* Surging paper storm waves outside window */}
      <g transform={`translate(${wave1X}, 0)`} filter="url(#s2-shadow-soft)">
        <path
          d={`M -120 960 Q 140 870 380 950 T 880 940 T 1220 960 L 1220 ${HEIGHT} L -120 ${HEIGHT} Z`}
          fill="#0F2042"
        />
      </g>
      <g transform={`translate(${wave2X}, 0)`} filter="url(#s2-shadow-mid)">
        <path
          d={`M -120 1070 Q 190 990 460 1060 T 940 1050 T 1240 1070 L 1240 ${HEIGHT} L -120 ${HEIGHT} Z`}
          fill="#162D59"
        />
      </g>

      {/* Interior dark paper room wall framing the large window */}
      <path
        d={`M 0 0 H ${WIDTH} V ${HEIGHT} H 0 Z M 130 280 H 950 V 1240 H 130 Z`}
        fill="#131C31"
        fillRule="evenodd"
        filter="url(#s2-shadow-deep)"
      />

      {/* Window mullions */}
      <rect x={532} y={280} width={16} height={960} fill="#1B2742" />
      <rect x={130} y={740} width={820} height={16} fill="#1B2742" />
      <rect x={100} y={1240} width={880} height={38} rx={6} fill="#212E4D" filter="url(#s2-shadow-mid)" />

      {/* Warm amber desk lamp glow inside room */}
      <circle
        cx={720}
        cy={1130}
        r={interpolate(lampBreath, [0.7, 1], [340, 420])}
        fill="url(#s2-lamp-glow)"
        filter="url(#s2-warm-glow)"
      />

      {/* Cozy desk lamp paper cutout */}
      <g transform="translate(720, 1080)" filter="url(#s2-shadow-deep)">
        {/* Lamp base & stem */}
        <rect x={-38} y={150} width={76} height={14} rx={5} fill="#36415E" />
        <rect x={-6} y={40} width={12} height={115} fill="#465375" />
        {/* Warm lampshade */}
        <polygon points="-58,45 58,45 36,-25 -36,-25" fill="#FFD166" />
        <polygon
          points="-58,45 58,45 36,-25 -36,-25"
          fill="#FFF2B2"
          opacity={lampBreath * 0.65}
        />
      </g>

      {/* Two huddled silhouettes leaning together inside safely */}
      <g transform="translate(410, 1240)" filter="url(#s2-shadow-deep)">
        {/* Person A (left, slightly taller) */}
        <path
          d="M -75 0 C -75 -110 -45 -180 0 -180 C 40 -180 65 -110 65 0 Z"
          fill="#1D2842"
        />
        <circle cx={-8} cy={-215} r={42} fill="#1D2842" />
        {/* Person B (leaning shoulder-to-shoulder) */}
        <path
          d="M 10 0 C 10 -95 35 -155 78 -155 C 120 -155 145 -95 145 0 Z"
          fill="#263454"
        />
        <circle cx={68} cy={-186} r={37} fill="#263454" />
        {/* Subtle warm rim highlight from the lamp */}
        <path
          d="M 105 -186 A 37 37 0 0 1 82 -152"
          stroke="#FFD166"
          strokeWidth={4}
          fill="none"
          opacity={0.7 * lampBreath}
        />
      </g>

      <PaperGrainOverlay idPrefix="s2" />
    </svg>
  );
};
