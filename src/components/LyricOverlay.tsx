import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface LyricOverlayProps {
  lyric: string;
  durationInFrames: number;
  accentColor?: string;
}

export const LyricOverlay: React.FC<LyricOverlayProps> = ({
  lyric,
  durationInFrames,
  accentColor = "#F7E6C4",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 110, mass: 0.9 },
  });

  const exitOpacity = interpolate(
    frame,
    [Math.max(0, durationInFrames - 12), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const translateY = interpolate(enter, [0, 1], [18, 0]);
  const opacity = Math.min(enter, exitOpacity);

  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        right: 72,
        bottom: 130,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity,
        transform: `translateY(${translateY}px)`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: 48,
          height: 2,
          backgroundColor: accentColor,
          opacity: 0.55,
          marginBottom: 18,
          borderRadius: 2,
        }}
      />
      <div
        style={{
          fontFamily:
            '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", sans-serif',
          fontSize: 38,
          fontWeight: 500,
          letterSpacing: "0.08em",
          lineHeight: 1.5,
          color: "#FFFDF7",
          textAlign: "center",
          textShadow: "0 4px 18px rgba(4, 8, 20, 0.85), 0 1px 3px rgba(0, 0, 0, 0.9)",
        }}
      >
        {lyric}
      </div>
    </div>
  );
};
