export type MotionType =
  | "zoom-in"
  | "zoom-out"
  | "pan-left"
  | "pan-right"
  | "rise-up"
  | "radial-burst"
  | "curtain-split"
  | "drop-down"
  | "gentle-breathe";

export type SfxType =
  | "none"
  | "paper_slide"
  | "rain_ambience"
  | "paper_tear"
  | "key_drop";

export interface VisualStyleBible {
  styleName: string;
  artDirection: string;
  colorPalette: [string, string, string, string, string];
  lighting: string;
  moodArc: string;
}

export interface SceneSpec {
  id: number;
  name: string;
  lyric: string;
  startSec: number;
  endSec: number;
  emotion: string;
  cameraMotion: MotionType;
  visualPrompt: string;
  imageUrl?: string;
  sfx: SfxType;
}

export interface MVProject {
  songTitle: string;
  artist: string;
  audioUrl: string;
  durationSec: number;
  bpm: number;
  fps: number;
  width: number;
  height: number;
  agentSystemPrompt: string;
  styleBible: VisualStyleBible;
  scenes: SceneSpec[];
}
