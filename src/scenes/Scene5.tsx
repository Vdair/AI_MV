import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { BEAT_FRAMES, HEIGHT, WIDTH } from "../config";
import { PaperCutDefs, PaperGrainOverlay } from "../components/PaperCutDefs";

const DISTANT_WINDOWS = [
  { x: 110, y: 760 }, { x: 165, y: 790 }, { x: 240, y: 740 }, { x: 310, y: 800 },
  { x: 420, y: 770 }, { x: 495, y: 735 }, { x: 580, y: 785 }, { x: 660, y: 745 },
  { x: 740, y: 795 }, { x: 825, y: 755 }, { x: 910, y: 780 }, { x: 970, y: 740 },
  { x: 150, y: 850 }, { x: 280, y: 865 }, { x: 460, y: 840 }, { x: 615, y: 860 },
  { x: 785, y: 845 }, { x: 895, y: 870 },
];

export const Scene5: React.FC = () => {
  const frame = useCurrentFrame();

  // Camera glides up over the overpass crowd toward the distant city lights
  const cameraRise = interpolate(frame, [0, 150], [0, -110], {
    extrapolateRight: "clamp",
  });

  const activeBeat = Math.floor(frame / BEAT_FRAMES);
  const halfBeatsElapsed = Math.floor(frame / (BEAT_FRAMES / 2));

  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{ display: "block", backgroundColor: "#3B1F3B" }}
    >
      <PaperCutDefs idPrefix="s5" />
      <defs>
        <linearGradient id="s5-dusk-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#351C3D" />
          <stop offset="45%" stopColor="#9B4F72" />
          <stop offset="82%" stopColor="#E68A8C" />
          <stop offset="100%" stopColor="#F8C291" />
        </linearGradient>
      </defs>

      {/* Pink dusk sky */}
      <rect width={WIDTH} height={HEIGHT} fill="url(#s5-dusk-sky)" />

      {/* Warm setting sun */}
      <circle cx={540} cy={620 + cameraRise * 0.2} r={140} fill="#FFE2A8" opacity={0.45} filter="url(#s5-warm-glow)" />

      {/* Distant city skyline & thousands of lights turning on every half-beat */}
      <g transform={`translate(0, ${cameraRise * 0.35})`} filter="url(#s5-shadow-soft)">
        <path
          d="M 0 820 L 0 700 L 95 700 L 95 660 L 210 660 L 210 720 L 320 720 L 320 640 L 450 640 L 450 710 L 560 710 L 560 630 L 700 630 L 700 700 L 840 700 L 840 650 L 980 650 L 980 710 L 1080 710 L 1080 980 L 0 980 Z"
          fill="#4E2D4C"
        />
        {DISTANT_WINDOWS.map((win, idx) => {
          const lit = idx <= halfBeatsElapsed + 2;
          return (
            <rect
              key={idx}
              x={win.x}
              y={win.y}
              width={22}
              height={28}
              rx={2}
              fill={lit ? "#FFE194" : "#3B203B"}
              opacity={lit ? 0.92 : 0.45}
            />
          );
        })}
      </g>

      {/* Overpass depth perspective deck & railings */}
      <g transform={`translate(0, ${cameraRise})`}>
        {/* Far railing */}
        <rect x={0} y={1020} width={WIDTH} height={18} fill="#5E3556" filter="url(#s5-shadow-soft)" />
        {/* Overpass walkway */}
        <polygon points="0,1038 1080,1038 1080,1520 0,1520" fill="#462643" filter="url(#s5-shadow-mid)" />

        {/* Passerby silhouettes crossing left & right per beat */}
        {[0, 1, 2, 3, 4].map((layerIdx) => {
          const dir = layerIdx % 2 === 0 ? 1 : -1;
          const beatOffset = ((frame - layerIdx * 10) % (BEAT_FRAMES * 2)) / (BEAT_FRAMES * 2);
          const xPos = dir > 0
            ? interpolate(beatOffset, [0, 1], [-140, WIDTH + 140])
            : interpolate(beatOffset, [0, 1], [WIDTH + 140, -140]);
          const yPos = 1140 + layerIdx * 72;
          const scale = 0.72 + layerIdx * 0.12;
          const opacity = activeBeat >= layerIdx - 1 ? 0.88 : 0.65;

          return (
            <g
              key={layerIdx}
              transform={`translate(${xPos}, ${yPos}) scale(${scale})`}
              opacity={opacity}
              filter="url(#s5-shadow-mid)"
            >
              <path d="M -26 0 L -18 -135 C -18 -155 18 -155 18 -135 L 26 0 Z" fill="#29142B" />
              <circle cx={0} cy={-172} r={26} fill="#29142B" />
            </g>
          );
        })}

        {/* Foreground overpass concrete base */}
        <rect x={0} y={1490} width={WIDTH} height={580} fill="#231226" filter="url(#s5-shadow-deep)" />
      </g>

      <PaperGrainOverlay idPrefix="s5" />
    </svg>
  );
};
