import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { SECTION } from "../constants";
import { fadeIn } from "../utils/animation";

type Props = {
  label?: string;
};

export const SectionLabel: React.FC<Props> = ({ label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!label) return null;

  const opacity = fadeIn(frame, fps);

  return (
    <div
      style={{
        position: "absolute",
        top: SECTION.TOP,
        left: SECTION.LEFT,
        padding: "8px 24px",
        background: SECTION.BG_COLOR,
        backdropFilter: "blur(4px)",
        borderRadius: 12,
        opacity,
        zIndex: 50,
      }}
    >
      <span
        style={{
          color: "#FFFFFF",
          fontSize: SECTION.FONT_SIZE,
          fontWeight: 700,
          fontFamily:
            "'Noto Sans JP', 'Hiragino Sans', system-ui, sans-serif",
        }}
      >
        {label}
      </span>
    </div>
  );
};
