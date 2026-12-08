import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { LyricOverlay } from "./components/LyricOverlay";
import { MVProject, MotionType, SceneSpec, VisualStyleBible } from "./types/mv";

const resolveMediaSrc = (url: string): string => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  const clean = url.startsWith("/") ? url.slice(1) : url;
  return staticFile(clean);
};

interface DynamicSceneProps {
  scene: SceneSpec;
  styleBible: VisualStyleBible;
  bpm: number;
  durationInFrames: number;
}

const getMotionTransform = (
  motion: MotionType,
  progress: number,
  beatPulse: number,
  enterSpring: number
): { transform: string; opacity: number; flashOpacity: number } => {
  const pulseScale = 1 + beatPulse * 0.014;
  switch (motion) {
    case "zoom-in": {
      const s = interpolate(progress, [0, 1], [1.0, 1.18]) * pulseScale;
      return { transform: `scale(${s})`, opacity: 1, flashOpacity: 0 };
    }
    case "zoom-out": {
      const s = interpolate(progress, [0, 1], [1.22, 1.02]) * pulseScale;
      return { transform: `scale(${s})`, opacity: 1, flashOpacity: 0 };
    }
    case "pan-left": {
      const x = interpolate(progress, [0, 1], [35, -35]);
      return { transform: `scale(${1.12 * pulseScale}) translateX(${x}px)`, opacity: 1, flashOpacity: 0 };
    }
    case "pan-right": {
      const x = interpolate(progress, [0, 1], [-35, 35]);
      return { transform: `scale(${1.12 * pulseScale}) translateX(${x}px)`, opacity: 1, flashOpacity: 0 };
    }
    case "rise-up": {
      const y = interpolate(progress, [0, 1], [42, -26]);
      return { transform: `scale(${1.1 * pulseScale}) translateY(${y}px)`, opacity: 1, flashOpacity: 0 };
    }
    case "drop-down": {
      const y = interpolate(progress, [0, 1], [-45, 45]);
      const s = interpolate(progress, [0, 1], [1.14, 1.04]);
      return { transform: `scale(${s * pulseScale}) translateY(${y}px)`, opacity: 1, flashOpacity: 0 };
    }
    case "radial-burst": {
      const s = interpolate(enterSpring, [0, 1], [0.92, 1.12]) * pulseScale;
      const flashOpacity = interpolate(progress, [0, 0.14, 0.35], [0, 0.65, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      return { transform: `scale(${s})`, opacity: 1, flashOpacity };
    }
    case "curtain-split": {
      const s = interpolate(progress, [0, 1], [1.06, 1.15]) * pulseScale;
      return { transform: `scale(${s})`, opacity: 1, flashOpacity: 0 };
    }
    case "gentle-breathe":
    default: {
      const s = (1.04 + Math.sin(progress * Math.PI * 2) * 0.025) * pulseScale;
      return { transform: `scale(${s})`, opacity: 1, flashOpacity: 0 };
    }
  }
};

const DynamicSceneView: React.FC<DynamicSceneProps> = ({
  scene,
  styleBible,
  bpm,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateRight: "clamp",
  });
  const beatFrames = Math.max(1, (60 / Math.max(40, bpm)) * fps);
  const beatPulse = Math.max(0, Math.sin(((frame % beatFrames) / beatFrames) * Math.PI));

  const enterSpring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const fadeIn = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(
    frame,
    [Math.max(0, durationInFrames - 10), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const { transform, flashOpacity } = getMotionTransform(
    scene.cameraMotion,
    progress,
    beatPulse,
    enterSpring
  );

  const accentColor = styleBible.colorPalette[3] || "#FFD166";
  const bgColor = styleBible.colorPalette[0] || "#070D1F";

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor, opacity: Math.min(fadeIn, fadeOut) }}>
      {scene.imageUrl ? (
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <Img
            src={resolveMediaSrc(scene.imageUrl)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform,
              transformOrigin: "center center",
            }}
          />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 45%, ${styleBible.colorPalette[2] || "#243B6B"}, ${bgColor})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#CBD5E1",
            fontSize: 32,
            padding: 80,
            textAlign: "center",
          }}
        >
          待生成画面：{scene.name}
        </AbsoluteFill>
      )}

      {/* Subtle cinematic vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 45%, rgba(4,7,18,0.62) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Beat flash for radial-burst */}
      {flashOpacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#FFF5D6",
            opacity: flashOpacity,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Lyric */}
      <LyricOverlay
        lyric={scene.lyric}
        durationInFrames={durationInFrames}
        accentColor={accentColor}
      />
    </AbsoluteFill>
  );
};

export interface DynamicMVProps {
  project: MVProject;
}

export const DynamicMV: React.FC<DynamicMVProps> = ({ project }) => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: project.styleBible.colorPalette[0] || "#050914" }}>
      {project.audioUrl && (
        <Audio src={resolveMediaSrc(project.audioUrl)} volume={0.95} />
      )}

      {project.scenes.map((scene) => {
        const from = Math.round(scene.startSec * fps);
        const end = Math.round(scene.endSec * fps);
        const durationInFrames = Math.max(1, end - from);

        return (
          <React.Fragment key={scene.id}>
            {scene.sfx && scene.sfx !== "none" && (
              <Sequence from={from + 4} durationInFrames={Math.min(45, durationInFrames)}>
                <Audio
                  src={staticFile(`sfx/${scene.sfx}.wav`)}
                  volume={scene.sfx === "rain_ambience" ? 0.22 : 0.38}
                />
              </Sequence>
            )}
            <Sequence
              name={`Scene ${scene.id} - ${scene.name}`}
              from={from}
              durationInFrames={durationInFrames}
            >
              <DynamicSceneView
                scene={scene}
                styleBible={project.styleBible}
                bpm={project.bpm}
                durationInFrames={durationInFrames}
              />
            </Sequence>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
