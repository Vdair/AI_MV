import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BEAT_FRAMES, HEIGHT, WIDTH } from "../config";
import { PaperCutDefs, PaperGrainOverlay } from "../components/PaperCutDefs";

const FALLING_CITY_LAYERS = [
  { color: "#36445C", y: 660, x1: 60, w1: 210, x2: 810, w2: 210 },
  { color: "#2F3C52", y: 740, x1: 150, w1: 200, x2: 730, w2: 200 },
  { color: "#29354A", y: 820, x1: 20, w1: 230, x2: 830, w2: 230 },
  { color: "#232E40", y: 900, x1: 230, w1: 180, x2: 670, w2: 180 },
  { color: "#1D2636", y: 980, x1: 100, w1: 220, x2: 760, w2: 220 },
  { color: "#171F2E", y: 1060, x1: -20, w1: 260, x2: 840, w2: 260 },
];

export const Scene9: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Gentle fade out at the very end ("一点不大")
  const finalFadeOut = interpolate(frame, [66, 90], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cx = WIDTH / 2;
  const cy = HEIGHT * 0.56;

  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{ display: "block", backgroundColor: "#0E131D" }}
    >
      <PaperCutDefs idPrefix="s9" />
      <defs>
        <linearGradient id="s9-faded-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#172030" />
          <stop offset="100%" stopColor="#2B374C" />
        </linearGradient>
        <radialGradient id="s9-house-glow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#FFF0C2" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#FFB84D" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#FFB84D" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g opacity={finalFadeOut}>
        {/* Faded slate-blue dusk */}
        <rect width={WIDTH} height={HEIGHT} fill="url(#s9-faded-sky)" />

        {/* Tiny warm-lit paper house standing alone in the center */}
        <circle
          cx={cx}
          cy={cy}
          r={240}
          fill="url(#s9-house-glow)"
          filter="url(#s9-warm-glow)"
        />
        <g transform={`translate(${cx}, ${cy})`} filter="url(#s9-shadow-deep)">
          <polygon points="-76,-22 0,-88 76,-22" fill="#3E4E6B" />
          <rect x={-58} y={-22} width={116} height={88} rx={4} fill="#2A364D" />
          <rect x={-22} y={0} width={44} height={42} rx={3} fill="#FFD166" />
          <rect x={-2} y={0} width={4} height={42} fill="#2A364D" />
          <rect x={-22} y={19} width={44} height={4} fill="#2A364D" />
        </g>

        {/* 6 symmetrical city highrise layers dropping down one by one per beat */}
        {FALLING_CITY_LAYERS.map((layer, idx) => {
          const dropFrame = Math.round(idx * (BEAT_FRAMES * 0.48));
          const drop = spring({
            frame: Math.max(0, frame - dropFrame),
            fps,
            config: { damping: 16, stiffness: 100 },
          });
          const translateY = interpolate(drop, [0, 1], [0, HEIGHT - layer.y + 180]);

          return (
            <g
              key={idx}
              transform={`translate(0, ${translateY})`}
              filter="url(#s9-shadow-mid)"
            >
              <rect
                x={layer.x1}
                y={layer.y}
                width={layer.w1}
                height={HEIGHT - layer.y + 120}
                rx={4}
                fill={layer.color}
              />
              <rect
                x={layer.x2}
                y={layer.y}
                width={layer.w2}
                height={HEIGHT - layer.y + 120}
                rx={4}
                fill={layer.color}
              />
            </g>
          );
        })}

        {/* Quiet horizon ground */}
        <rect
          x={0}
          y={cy + 66}
          width={WIDTH}
          height={HEIGHT - (cy + 66)}
          fill="#141B29"
          filter="url(#s9-shadow-mid)"
        />
      </g>

      <PaperGrainOverlay idPrefix="s9" />
    </svg>
  );
};
