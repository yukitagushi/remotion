import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { SUBTITLE } from "../constants";
import { fadeIn } from "../utils/animation";

type Props = {
  text: string;
};

export const SubtitleBox: React.FC<Props> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!text) return null;

  const opacity = fadeIn(frame, fps);

  // Auto-shrink font size for long text
  let fontSize: number = SUBTITLE.FONT_SIZE;
  if (text.length > SUBTITLE.MAX_CHARS) {
    const ratio = SUBTITLE.MAX_CHARS / text.length;
    fontSize = Math.max(
      SUBTITLE.FONT_SIZE_MIN,
      Math.floor(SUBTITLE.FONT_SIZE * ratio),
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        left: SUBTITLE.LEFT,
        right: SUBTITLE.RIGHT,
        bottom: SUBTITLE.BOTTOM,
        height: SUBTITLE.HEIGHT,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 32px",
        background: SUBTITLE.BG_COLOR,
        backdropFilter: "blur(8px)",
        borderRadius: 16,
        opacity,
      }}
    >
      <span
        style={{
          color: "#FFFFFF",
          fontSize,
          fontWeight: 600,
          lineHeight: 1.4,
          textAlign: "center",
          fontFamily:
            "'Noto Sans JP', 'Hiragino Sans', system-ui, sans-serif",
        }}
      >
        {text}
      </span>
    </div>
  );
};
