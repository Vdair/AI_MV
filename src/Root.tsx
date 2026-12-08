import React from "react";
import { Composition } from "remotion";
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "./config";
import { DEFAULT_PROJECT } from "./defaultProject";
import { DynamicMV, DynamicMVProps } from "./DynamicMV";
import { ZugouMV } from "./ZugouMV";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ZugouMV"
        component={ZugouMV}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="DynamicMV"
        component={DynamicMV as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{ project: DEFAULT_PROJECT }}
        calculateMetadata={({ props }) => {
          const p = (props as unknown as DynamicMVProps)?.project || DEFAULT_PROJECT;
          const fps = p.fps || FPS;
          const durationInFrames = Math.max(1, Math.round((p.durationSec || 37) * fps));
          return {
            durationInFrames,
            fps,
            width: p.width || WIDTH,
            height: p.height || HEIGHT,
          };
        }}
      />
    </>
  );
};
