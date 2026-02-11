import React from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { NAVIGATOR } from "../constants";
import { float } from "../utils/animation";

type Props = {
  character: string;
  position?: "bottom-left" | "bottom-right";
};

export const Navigator: React.FC<Props> = ({
  character,
  position = "bottom-left",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const floatY = float(frame, fps);

  const isLeft = position === "bottom-left";

  return (
    <div
      style={{
        position: "absolute",
        [isLeft ? "left" : "right"]: NAVIGATOR.LEFT,
        bottom: NAVIGATOR.BOTTOM,
        height: NAVIGATOR.HEIGHT,
        zIndex: NAVIGATOR.Z_INDEX,
        transform: `translateY(${floatY}px)`,
        filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.3))",
      }}
    >
      <Img
        src={staticFile(`chara_${character}-default.png`)}
        style={{
          height: "100%",
          objectFit: "contain",
        }}
      />
    </div>
  );
};
