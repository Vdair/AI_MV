import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { BEAT_FRAMES, getSceneTiming } from "./config";
import { LyricOverlay } from "./components/LyricOverlay";
import { Scene1 } from "./scenes/Scene1";
import { Scene2 } from "./scenes/Scene2";
import { Scene3 } from "./scenes/Scene3";
import { BURST_FRAME, Scene4 } from "./scenes/Scene4";
import { Scene5 } from "./scenes/Scene5";
import { Scene6 } from "./scenes/Scene6";
import { Scene7 } from "./scenes/Scene7";
import { Scene8 } from "./scenes/Scene8";
import { Scene9 } from "./scenes/Scene9";

const SCENES = [
  { id: 1, Component: Scene1, accent: "#FFD166" },
  { id: 2, Component: Scene2, accent: "#FFD166" },
  { id: 3, Component: Scene3, accent: "#E0B660" },
  { id: 4, Component: Scene4, accent: "#FFE599" },
  { id: 5, Component: Scene5, accent: "#F8C291" },
  { id: 6, Component: Scene6, accent: "#8FA8D6" },
  { id: 7, Component: Scene7, accent: "#E0B660" },
  { id: 8, Component: Scene8, accent: "#FFD166" },
  { id: 9, Component: Scene9, accent: "#D8E1F0" },
];

export const ZugouMV: React.FC = () => {
  const s1 = getSceneTiming(1);
  const s2 = getSceneTiming(2);
  const s4 = getSceneTiming(4);
  const s6 = getSceneTiming(6);
  const s7 = getSceneTiming(7);

  return (
    <AbsoluteFill style={{ backgroundColor: "#050914" }}>
      {/* Main song chorus track */}
      <Audio src={staticFile("zugou_bgm.mp3")} volume={0.95} />

      {/* Scene 1 SFX: paper layers sliding into place */}
      {[0, 3, 6].map((beatIdx) => (
        <Sequence
          key={`s1-sfx-${beatIdx}`}
          from={s1.from + Math.round(beatIdx * BEAT_FRAMES)}
          durationInFrames={30}
        >
          <Audio src={staticFile("sfx/paper_slide.wav")} volume={0.24} />
        </Sequence>
      ))}

      {/* Scene 2 SFX: gentle rain ambience */}
      <Sequence from={s2.from} durationInFrames={s2.durationInFrames}>
        <Audio src={staticFile("sfx/rain_ambience.wav")} volume={0.22} />
      </Sequence>

      {/* Scene 4 SFX: crisp paper tear + heavy sub hit at burst frame */}
      <Sequence from={s4.from + BURST_FRAME} durationInFrames={40}>
        <Audio src={staticFile("sfx/paper_tear.wav")} volume={0.48} />
      </Sequence>

      {/* Scene 6 SFX: paper curtain slide on split beats */}
      <Sequence from={s6.from + 6} durationInFrames={30}>
        <Audio src={staticFile("sfx/paper_slide.wav")} volume={0.3} />
      </Sequence>
      <Sequence
        from={s6.from + Math.round(BEAT_FRAMES * 2)}
        durationInFrames={30}
      >
        <Audio src={staticFile("sfx/paper_slide.wav")} volume={0.28} />
      </Sequence>

      {/* Scene 7 SFX: metallic key drop */}
      <Sequence from={s7.from + 8} durationInFrames={45}>
        <Audio src={staticFile("sfx/key_drop.wav")} volume={0.45} />
      </Sequence>

      {/* Visual 9-scene timeline */}
      {SCENES.map(({ id, Component, accent }) => {
        const timing = getSceneTiming(id);
        return (
          <Sequence
            key={id}
            name={`Scene ${id} - ${timing.name}`}
            from={timing.from}
            durationInFrames={timing.durationInFrames}
          >
            <AbsoluteFill>
              <Component />
              <LyricOverlay
                lyric={timing.lyric}
                durationInFrames={timing.durationInFrames}
                accentColor={accent}
              />
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
