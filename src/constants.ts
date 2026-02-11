export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const TRANSITION_FRAMES = 6;

export const NAVIGATOR = {
  LEFT: 10,
  BOTTOM: -60,
  HEIGHT: 340,
  Z_INDEX: 101,
} as const;

export const SUBTITLE = {
  LEFT: 240,
  RIGHT: 40,
  BOTTOM: 16,
  HEIGHT: 130,
  FONT_SIZE: 44,
  FONT_SIZE_MIN: 26,
  MAX_CHARS: 40,
  BG_COLOR: "rgba(0,30,60,0.85)",
} as const;

export const CANVAS = {
  TOP: 20,
  LEFT: 40,
  RIGHT: 40,
  BOTTOM: 170,
} as const;

export const SECTION = {
  TOP: 16,
  LEFT: 16,
  FONT_SIZE: 36,
  BG_COLOR: "rgba(0,60,120,0.75)",
} as const;

export const HIGHLIGHT = {
  BOTTOM: 160,
  FONT_SIZE: 64,
  BG_COLOR: "rgba(255,210,0,0.92)",
} as const;

export const WATERMARK = {
  TOP: 16,
  RIGHT: 16,
  HEIGHT: 90,
  OPACITY: 0.35,
} as const;
