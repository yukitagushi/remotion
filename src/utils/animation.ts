import { interpolate, spring, Easing } from "remotion";

// ───── 基本アニメーション ─────

export function fadeIn(
  frame: number,
  fps: number,
  duration = 15,
): number {
  return interpolate(frame, [0, duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

export function fadeOut(
  frame: number,
  totalFrames: number,
  duration = 15,
): number {
  return interpolate(
    frame,
    [totalFrames - duration, totalFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
}

export function scaleIn(
  frame: number,
  fps: number,
  delay = 0,
): number {
  return spring({
    frame: frame - delay,
    fps,
    config: { damping: 12, stiffness: 120, mass: 0.8 },
  });
}

export function slideInFromLeft(
  frame: number,
  fps: number,
  delay = 0,
): number {
  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 12, stiffness: 120, mass: 0.8 },
  });
  return interpolate(progress, [0, 1], [120, 0]);
}

export function slideInFromRight(
  frame: number,
  fps: number,
  delay = 0,
): number {
  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 12, stiffness: 120, mass: 0.8 },
  });
  return interpolate(progress, [0, 1], [-120, 0]);
}

export function slideInFromBottom(
  frame: number,
  fps: number,
  delay = 0,
): number {
  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 12, stiffness: 120, mass: 0.8 },
  });
  return interpolate(progress, [0, 1], [80, 0]);
}

export function slideInFromTop(
  frame: number,
  fps: number,
  delay = 0,
): number {
  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 12, stiffness: 120, mass: 0.8 },
  });
  return interpolate(progress, [0, 1], [-80, 0]);
}

export function popIn(
  frame: number,
  fps: number,
  delay = 0,
): number {
  return spring({
    frame: frame - delay,
    fps,
    config: { damping: 8, stiffness: 200, mass: 0.6 },
  });
}

export function staggerDelay(index: number, delay = 8): number {
  return index * delay;
}

export function pulse(frame: number, fps: number): number {
  const period = 2; // seconds
  return 1 + 0.03 * Math.sin((2 * Math.PI * frame) / (fps * period));
}

export function float(
  frame: number,
  fps: number,
  amplitude = 6,
  period = 3,
): number {
  return amplitude * Math.sin((2 * Math.PI * frame) / (fps * period));
}

// ───── 新規アニメーション ─────

/** 回転しながら拡大して登場 */
export function rotateIn(
  frame: number,
  fps: number,
  delay = 0,
): number {
  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 10, stiffness: 150, mass: 0.7 },
  });
  return interpolate(progress, [0, 1], [180, 0]);
}

/** 弾むバウンス */
export function bounceIn(
  frame: number,
  fps: number,
  delay = 0,
): number {
  return spring({
    frame: frame - delay,
    fps,
    config: { damping: 5, stiffness: 250, mass: 0.5 },
  });
}

/** ゆったりズームイン（Ken Burns風） */
export function zoomSlow(
  frame: number,
  totalFrames: number,
  from = 1.0,
  to = 1.15,
): number {
  return interpolate(frame, [0, totalFrames], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.ease),
  });
}

/** タイプライター効果のための文字数計算 */
export function typewriter(
  frame: number,
  fps: number,
  textLength: number,
  charsPerSecond = 15,
): number {
  const totalChars = Math.floor((frame / fps) * charsPerSecond);
  return Math.min(totalChars, textLength);
}

/** グロー/シマー効果 */
export function glow(
  frame: number,
  fps: number,
  period = 1.5,
  min = 8,
  max = 24,
): number {
  const t = Math.sin((2 * Math.PI * frame) / (fps * period));
  return interpolate(t, [-1, 1], [min, max]);
}

/** 揺れ(shake) */
export function shake(
  frame: number,
  fps: number,
  amplitude = 3,
  frequency = 12,
): number {
  return amplitude * Math.sin((2 * Math.PI * frequency * frame) / fps);
}

/** パーティクル位置計算 */
export function particlePosition(
  frame: number,
  fps: number,
  startX: number,
  startY: number,
  velocityX: number,
  velocityY: number,
  gravity = 0.5,
): { x: number; y: number; opacity: number } {
  const t = frame / fps;
  return {
    x: startX + velocityX * t,
    y: startY + velocityY * t + 0.5 * gravity * t * t * 60,
    opacity: Math.max(0, 1 - t * 0.8),
  };
}

/** スライドとフェードを組み合わせた汎用入場 */
export function slideAndFade(
  frame: number,
  fps: number,
  delay = 0,
  direction: "left" | "right" | "top" | "bottom" = "bottom",
): { translateX: number; translateY: number; opacity: number } {
  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 14, stiffness: 100, mass: 0.9 },
  });
  const opacityVal = interpolate(frame - delay, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const offset = 60;
  let translateX = 0;
  let translateY = 0;
  switch (direction) {
    case "left":
      translateX = interpolate(progress, [0, 1], [offset, 0]);
      break;
    case "right":
      translateX = interpolate(progress, [0, 1], [-offset, 0]);
      break;
    case "top":
      translateY = interpolate(progress, [0, 1], [-offset, 0]);
      break;
    case "bottom":
      translateY = interpolate(progress, [0, 1], [offset, 0]);
      break;
  }
  return { translateX, translateY, opacity: opacityVal };
}

/** 数値カウントアップ */
export function countUp(
  frame: number,
  fps: number,
  target: number,
  durationSec = 1.5,
  delay = 0,
): number {
  const elapsed = Math.max(0, frame - delay);
  const progress = interpolate(elapsed, [0, durationSec * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return Math.round(target * progress);
}

/** 進捗バーアニメーション */
export function progressBar(
  frame: number,
  fps: number,
  target = 1,
  durationSec = 1.2,
  delay = 0,
): number {
  const elapsed = Math.max(0, frame - delay);
  return interpolate(elapsed, [0, durationSec * fps], [0, target], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
}

// ───── 30秒シーン用アニメーション ─────

/** 任意フレームからフェードイン（phased animation用） */
export function phaseOpacity(
  frame: number,
  startFrame: number,
  fadeDuration = 20,
): number {
  return interpolate(frame, [startFrame, startFrame + fadeDuration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/** ゆっくり拡縮する呼吸エフェクト */
export function breathe(
  frame: number,
  fps: number,
  amplitude = 0.02,
  period = 4,
): number {
  return 1 + amplitude * Math.sin((2 * Math.PI * frame) / (fps * period));
}

/** 線描画の進捗 0→1 */
export function drawLine(
  frame: number,
  startFrame: number,
  durationFrames: number,
): number {
  return interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
}

/** レイアウト全体の超低速回転 */
export function slowRotate(
  frame: number,
  fps: number,
  degreesPerSecond = 1,
): number {
  return (frame / fps) * degreesPerSecond;
}
