import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { TRANSITION_FRAMES } from "../constants";

type Props = {
  children: React.ReactNode;
  transition?: string;
};

export const TransitionWrapper: React.FC<Props> = ({ children, transition = "fade" }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const tf = TRANSITION_FRAMES;

  let entryOpacity = interpolate(frame, [0, tf], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  let entryTransform = "";
  const exitOpacity = interpolate(frame, [durationInFrames - tf, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  switch (transition) {
    case "slideLeft":
      entryTransform = `translateX(${interpolate(frame, [0, tf], [100, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`;
      break;
    case "slideRight":
      entryTransform = `translateX(${interpolate(frame, [0, tf], [-100, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`;
      break;
    case "zoomIn": {
      const zoomProgress = spring({ frame, fps, config: { damping: 12, stiffness: 100, mass: 0.8 } });
      entryTransform = `scale(${interpolate(zoomProgress, [0, 1], [0.85, 1])})`;
      break;
    }
    case "slideUp":
      entryTransform = `translateY(${interpolate(frame, [0, tf], [60, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`;
      break;
    case "fade":
    default:
      break;
  }

  return (
    <div style={{ width: "100%", height: "100%", opacity: entryOpacity * exitOpacity, transform: entryTransform }}>
      {children}
    </div>
  );
};
