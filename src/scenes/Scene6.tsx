import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BEAT_FRAMES, HEIGHT, WIDTH } from "../config";
import { PaperCutDefs, PaperGrainOverlay } from "../components/PaperCutDefs";

export const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Curtain split accelerates on heavy beats
  const splitBeat1 = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 16, stiffness: 90 },
  });
  const splitBeat2 = spring({
    frame: Math.max(0, frame - Math.round(BEAT_FRAMES * 2)),
    fps,
    config: { damping: 16, stiffness: 85 },
  });

  const leftPull = interpolate(splitBeat1 + splitBeat2, [0, 2], [0, -290]);
  const rightPull = interpolate(splitBeat1 + splitBeat2, [0, 2], [0, 290]);

  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{ display: "block", backgroundColor: "#060B18" }}
    >
      <PaperCutDefs idPrefix="s6" />
      <defs>
        <linearGradient id="s6-void" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#040814" />
          <stop offset="100%" stopColor="#0D1B36" />
        </linearGradient>
      </defs>

      {/* Deep blue void revealed as curtains pull apart */}
      <rect width={WIDTH} height={HEIGHT} fill="url(#s6-void)" />

      {/* Midground right stage curtain paper layer + her silhouette */}
      <g transform={`translate(${rightPull}, 0)`} filter="url(#s6-shadow-mid)">
        <path
          d={`M ${WIDTH / 2 - 20} 0 L ${WIDTH + 320} 0 L ${WIDTH + 320} ${HEIGHT} L ${WIDTH / 2 - 20} ${HEIGHT} Q ${WIDTH / 2 + 30} ${HEIGHT / 2} ${WIDTH / 2 - 20} 0 Z`}
          fill="#26385E"
        />
        {/* Her silhouette on midground right paper */}
        <g transform={`translate(${WIDTH / 2 + 165}, 1220)`}>
          <path d="M -36 0 L -24 -180 C -24 -205 24 -205 24 -180 L 42 0 Z" fill="#131D33" />
          <circle cx={0} cy={-232} r={33} fill="#131D33" />
        </g>
      </g>

      {/* Foreground left stage curtain paper layer + his silhouette */}
      <g transform={`translate(${leftPull}, 0)`} filter="url(#s6-shadow-deep)">
        <path
          d={`M -320 0 L ${WIDTH / 2 + 20} 0 Q ${WIDTH / 2 - 30} ${HEIGHT / 2} ${WIDTH / 2 + 20} ${HEIGHT} L -320 ${HEIGHT} Z`}
          fill="#1B2A4A"
        />
        {/* His silhouette on foreground left paper */}
        <g transform={`translate(${WIDTH / 2 - 165}, 1260)`}>
          <path d="M -42 0 L -32 -195 C -32 -220 32 -220 32 -195 L 42 0 Z" fill="#0B1222" />
          <circle cx={0} cy={-250} r={36} fill="#0B1222" />
        </g>
      </g>

      <PaperGrainOverlay idPrefix="s6" />
    </svg>
  );
};
