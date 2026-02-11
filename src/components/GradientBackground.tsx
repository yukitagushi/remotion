import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { resolveBackground } from "../utils/color";

type Props = {
  background?: string;
};

export const GradientBackground: React.FC<Props> = ({ background }) => {
  const css = resolveBackground(background);

  if (css) {
    return (
      <AbsoluteFill
        style={{
          background: css,
        }}
      />
    );
  }

  if (background) {
    // Asset-based background (image or video)
    const ext = background.split(".").pop()?.toLowerCase();
    const isVideo = ext === "mp4" || ext === "webm";

    if (isVideo) {
      return (
        <AbsoluteFill>
          <video
            src={staticFile(background)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
            muted
            loop
          />
        </AbsoluteFill>
      );
    }

    return (
      <AbsoluteFill>
        <Img
          src={staticFile(background)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>
    );
  }

  // Default fallback
  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #FFFFFF, #F0F4F8)",
      }}
    />
  );
};
