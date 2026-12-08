import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BEAT_FRAMES, HEIGHT, WIDTH } from "../config";
import { PaperCutDefs, PaperGrainOverlay } from "../components/PaperCutDefs";

const BUILDING_LAYERS = [
  {
    color: "#0C152B",
    filter: "s1-shadow-soft",
    baseY: 620,
    buildings: [
      { x: 40, w: 190, h: 980 },
      { x: 260, w: 220, h: 1120 },
      { x: 520, w: 250, h: 1050 },
      { x: 810, w: 230, h: 990 },
    ],
  },
  {
    color: "#111D38",
    filter: "s1-shadow-soft",
    baseY: 720,
    buildings: [
      { x: -20, w: 240, h: 960 },
      { x: 240, w: 180, h: 880 },
      { x: 460, w: 260, h: 1020 },
      { x: 760, w: 290, h: 920 },
    ],
  },
  {
    color: "#17274A",
    filter: "s1-shadow-mid",
    baseY: 840,
    buildings: [
      { x: 70, w: 220, h: 880 },
      { x: 330, w: 240, h: 960 },
      { x: 620, w: 210, h: 890 },
      { x: 870, w: 220, h: 940 },
    ],
  },
  {
    color: "#1E325C",
    filter: "s1-shadow-mid",
    baseY: 960,
    buildings: [
      { x: -30, w: 260, h: 840 },
      { x: 270, w: 210, h: 780 },
      { x: 530, w: 270, h: 860 },
      { x: 830, w: 260, h: 820 },
    ],
  },
  {
    color: "#253D6E",
    filter: "s1-shadow-deep",
    baseY: 1100,
    buildings: [
      { x: 20, w: 240, h: 780 },
      { x: 310, w: 230, h: 720 },
      { x: 610, w: 220, h: 760 },
      { x: 860, w: 240, h: 800 },
    ],
  },
  {
    color: "#2E4980",
    filter: "s1-shadow-deep",
    baseY: 1260,
    buildings: [
      { x: -40, w: 280, h: 700 },
      { x: 790, w: 320, h: 720 },
    ],
  },
];

export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Beat 7 (index 6) triggers the foreground warm window frame
  const windowBeatFrame = Math.round(6 * BEAT_FRAMES);
  const windowSpring = spring({
    frame: Math.max(0, frame - windowBeatFrame),
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.9 },
  });

  const windowGlow = interpolate(
    frame,
    [windowBeatFrame, windowBeatFrame + 16],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Subtle upward camera tilt as city rises
  const cameraY = interpolate(frame, [0, 150], [45, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{ display: "block", backgroundColor: "#060B18" }}
    >
      <PaperCutDefs idPrefix="s1" />
      <defs>
        <linearGradient id="s1-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#050914" />
          <stop offset="60%" stopColor="#0D1833" />
          <stop offset="100%" stopColor="#1B2E54" />
        </linearGradient>
        <radialGradient id="s1-window-light" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#FFF0C2" />
          <stop offset="45%" stopColor="#FFB84D" />
          <stop offset="100%" stopColor="#E07A22" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Deep night sky */}
      <rect width={WIDTH} height={HEIGHT} fill="url(#s1-sky)" />

      {/* Distant crescent moon & stars */}
      <g opacity={0.75}>
        <circle cx={210} cy={220} r={42} fill="#EAE6D7" filter="url(#s1-shadow-soft)" />
        <circle cx={228} cy={210} r={38} fill="#081024" />
        {[
          [420, 150, 2.5],
          [690, 190, 2],
          [860, 130, 3],
          [540, 280, 1.8],
          [140, 360, 2],
          [930, 310, 2.2],
        ].map(([cx, cy, r], idx) => (
          <circle key={idx} cx={cx} cy={cy} r={r} fill="#F5ECD7" opacity={0.65} />
        ))}
      </g>

      {/* 6 rising urban highrise paper layers (1 per beat) */}
      <g transform={`translate(0, ${cameraY})`}>
        {BUILDING_LAYERS.map((layer, layerIdx) => {
          const triggerFrame = Math.round(layerIdx * BEAT_FRAMES);
          const rise = spring({
            frame: Math.max(0, frame - triggerFrame),
            fps,
            config: { damping: 16, stiffness: 105, mass: 1.0 },
          });
          const translateY = interpolate(rise, [0, 1], [HEIGHT - layer.baseY + 260, 0]);

          return (
            <g
              key={layerIdx}
              transform={`translate(0, ${translateY})`}
              filter={`url(#${layer.filter})`}
            >
              {layer.buildings.map((b, bIdx) => (
                <g key={bIdx}>
                  <rect
                    x={b.x}
                    y={layer.baseY + (bIdx % 2 === 0 ? 0 : 45)}
                    width={b.w}
                    height={b.h}
                    rx={4}
                    fill={layer.color}
                  />
                  {/* Subtle dark unlit window cutouts */}
                  {Array.from({ length: 4 }).map((_, row) =>
                    Array.from({ length: 2 }).map((__, col) => (
                      <rect
                        key={`${row}-${col}`}
                        x={b.x + 32 + col * (b.w * 0.42)}
                        y={layer.baseY + 80 + row * 72}
                        width={26}
                        height={36}
                        rx={2}
                        fill="#091124"
                        opacity={0.45}
                      />
                    ))
                  )}
                </g>
              ))}
            </g>
          );
        })}
      </g>

      {/* Beat 7: Foreground fixed warm window frame */}
      <g
        transform={`translate(${WIDTH / 2}, ${1180 + interpolate(windowSpring, [0, 1], [320, 0])}) scale(${interpolate(windowSpring, [0, 1], [0.85, 1])})`}
        opacity={windowSpring}
        filter="url(#s1-shadow-deep)"
      >
        {/* Warm glow halo behind the window */}
        <circle
          cx={0}
          cy={0}
          r={340}
          fill="url(#s1-window-light)"
          opacity={windowGlow * 0.85}
          filter="url(#s1-warm-glow)"
        />
        {/* Outer cardstock window wall */}
        <rect x={-190} y={-230} width={380} height={460} rx={12} fill="#182747" />
        {/* Warm lit window interior */}
        <rect
          x={-150}
          y={-190}
          width={300}
          height={380}
          rx={6}
          fill={windowGlow > 0.05 ? "#FFCA6B" : "#0D162B"}
        />
        {/* Crossbars */}
        <rect x={-10} y={-190} width={20} height={380} fill="#182747" />
        <rect x={-150} y={-10} width={300} height={20} fill="#182747" />
        {/* Sill */}
        <rect x={-215} y={220} width={430} height={28} rx={6} fill="#253C6B" />
      </g>

      <PaperGrainOverlay idPrefix="s1" />
    </svg>
  );
};
