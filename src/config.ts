export const FPS = 30;
export const BPM = 84;
export const DURATION_SECONDS = 37.0;
export const TOTAL_FRAMES = Math.round(DURATION_SECONDS * FPS); // 1110 frames

export const WIDTH = 1080;
export const HEIGHT = 1920;

export const BEAT_FRAMES = (60 / BPM) * FPS; // ~21.43 frames per beat

export interface CutPoint {
  id: number;
  name: string;
  lyric: string;
  startSec: number;
  endSec: number;
}

export const CUT_POINTS: CutPoint[] = [
  {
    id: 1,
    name: "筑屋",
    lyric: "能给她一个 不管多久都不会变动的家",
    startSec: 0.0,
    endSec: 5.0,
  },
  {
    id: 2,
    name: "收留",
    lyric: "收留所有的流浪 不让她觉得害怕",
    startSec: 5.0,
    endSec: 10.0,
  },
  {
    id: 3,
    name: "流转",
    lyric: "这间房 租过多少人 梦过了多少理想",
    startSec: 10.0,
    endSec: 15.0,
  },
  {
    id: 4,
    name: "爆发",
    lyric: "故事有没有 到她",
    startSec: 15.0,
    endSec: 19.0,
  },
  {
    id: 5,
    name: "远望",
    lyric: "后来她都找到了吗 曾经渴望的家",
    startSec: 19.0,
    endSec: 24.0,
  },
  {
    id: 6,
    name: "割裂",
    lyric: "那个人一定不像我 自卑到责怪她",
    startSec: 24.0,
    endSec: 28.0,
  },
  {
    id: 7,
    name: "坠落",
    lyric: "怪我吧",
    startSec: 28.0,
    endSec: 31.0,
  },
  {
    id: 8,
    name: "倒影",
    lyric: "明明她的梦",
    startSec: 31.0,
    endSec: 34.0,
  },
  {
    id: 9,
    name: "尾声",
    lyric: "一点不大",
    startSec: 34.0,
    endSec: 37.0,
  },
];

export const secToFrame = (sec: number): number => Math.round(sec * FPS);

export const getSceneTiming = (id: number) => {
  const cut = CUT_POINTS.find((c) => c.id === id);
  if (!cut) {
    throw new Error(`Unknown scene id: ${id}`);
  }
  const from = secToFrame(cut.startSec);
  const to = secToFrame(cut.endSec);
  return {
    ...cut,
    from,
    durationInFrames: to - from,
  };
};
