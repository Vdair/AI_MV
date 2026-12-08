import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BEAT_FRAMES, HEIGHT, WIDTH } from "../config";
import { PaperCutDefs, PaperGrainOverlay } from "../components/PaperCutDefs";

export const Scene8: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Push-in locked to heavy beats
  const beat1 = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 80 },
  });
  const beat2 = spring({
    frame: Math.max(0, frame - Math.round(BEAT_FRAMES * 2)),
    fps,
    config: { damping: 18, stiffness: 75 },
  });

  const pushScale = interpolate(beat1 + beat2, [0, 2], [1.0, 2.35]);
  const houseGlow = interpolate(frame, [0, 90], [0.6, 1.0], {
    extrapolateRight: "clamp",
  });

  const cx = WIDTH / 2;
  const cy = HEIGHT * 0.46;

  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{ display: "block", backgroundColor: "#091122" }}
    >
      <PaperCutDefs idPrefix="s8" />
      <defs>
        <radialGradient id="s8-iris" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#091326" />
          <stop offset="65%" stopColor="#1B2F52" />
          <stop offset="100%" stopColor="#2C4875" />
        </radialGradient>
        <radialGradient id="s8-house-light" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#FFF2C2" />
          <stop offset="50%" stopColor="#FFB84D" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FFB84D" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width={WIDTH} height={HEIGHT} fill="#091122" />

      {/* Camera push-in toward the tiny warm house reflected in the pupil */}
      <g transform={`translate(${cx}, ${cy}) scale(${pushScale})`}>
        {/* Eyelids / outer paper mask */}
        <path
          d="M -600 -500 H 600 V 500 H -600 Z M -420 0 Q 0 -250 420 0 Q 0 250 -420 0 Z"
          fill="#101A30"
          fillRule="evenodd"
          filter="url(#s8-shadow-deep)"
        />

        {/* Sclera & Iris paper layers */}
        <path
          d="M -420 0 Q 0 -250 420 0 Q 0 250 -420 0 Z"
          fill="#D9E2EC"
          opacity={0.14}
        />
        <circle cx={0} cy={0} r={195} fill="url(#s8-iris)" filter="url(#s8-shadow-mid)" />
        <circle cx={0} cy={0} r={108} fill="#060B17" />

        {/* Reflected tiny warm-lit paper house inside the pupil */}
        <circle
          cx={0}
          cy={0}
          r={130}
          fill="url(#s8-house-light)"
          opacity={houseGlow}
          filter="url(#s8-warm-glow)"
        />
        <g transform="translate(0, 12)" filter="url(#s8-shadow-soft)">
          {/* Roof */}
          <polygon points="-44,-14 0,-52 44,-14" fill="#3B4D70" />
          {/* House body */}
          <rect x={-34} y={-14} width={68} height={52} rx={3} fill="#2A3A59" />
          {/* Warm glowing window */}
          <rect x={-14} y={-2} width={28} height={26} rx={2} fill="#FFD166" />
        </g>

        {/* Subtle glass/tear reflection highlight */}
        <ellipse
          cx={-68}
          cy={-62}
          rx={24}
          ry={12}
          transform="rotate(-32 -68 -62)"
          fill="#FFFFFF"
          opacity={0.38}
        />
      </g>

      <PaperGrainOverlay idPrefix="s8" />
    </svg>
  );
};
