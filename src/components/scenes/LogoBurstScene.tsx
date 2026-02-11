import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GradientBackground } from "../GradientBackground";
import { SectionLabel } from "../SectionLabel";
import { SubtitleBox } from "../SubtitleBox";
import { popIn, float, bounceIn, phaseOpacity, slowRotate, rotateIn } from "../../utils/animation";

type LogoItem = { name: string; image: string };
type Props = {
  scene: {
    text: string;
    audio: string;
    logos: LogoItem[];
    burstStyle?: string;
    section?: string;
    background?: string;
    durationInFrames?: number;
  };
};

function getLogoPosition(index: number, total: number, burstStyle: string, areaWidth: number, areaHeight: number): { x: number; y: number } {
  // For 7+ logos, always use grid layout to avoid overlap
  if (burstStyle === "grid-stagger" || total > 6) {
    const cols = total <= 6 ? 3 : total <= 8 ? 4 : total <= 12 ? 4 : 5;
    const rows = Math.ceil(total / cols);
    const row = Math.floor(index / cols);
    const col = index % cols;
    const rowItems = row < rows - 1 ? cols : total - (rows - 1) * cols;
    const cellW = areaWidth / cols;
    const cellH = areaHeight / rows;
    // Center last row if it has fewer items
    const xOffset = row === rows - 1 ? (cols - rowItems) * cellW / 2 : 0;
    return { x: xOffset + col * cellW + cellW / 2, y: row * cellH + cellH / 2 };
  }
  const angle = (index / total) * 2 * Math.PI - Math.PI / 2;
  return { x: areaWidth / 2 + Math.cos(angle) * areaWidth * 0.35, y: areaHeight / 2 + Math.sin(angle) * areaHeight * 0.35 };
}

export const LogoBurstScene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const totalFrames = scene.durationInFrames ?? durationInFrames;
  const burstStyle = scene.burstStyle ?? "pop-scatter";
  const areaWidth = 1400;
  const areaHeight = 600;

  // Phase 1: Center label (0-90)
  const titleBounce = bounceIn(frame, fps, 0);
  const titleOpacity = phaseOpacity(frame, 0, 20);

  // Dynamic logo spacing
  const logoCount = scene.logos.length;
  const logoSpacing = Math.max(60, Math.floor((totalFrames - 300) / Math.max(logoCount, 1)));

  // Slow rotation of entire layout (after all logos in)
  const allLogosIn = 90 + logoCount * logoSpacing + 60;
  const layoutRotation = frame > allLogosIn ? slowRotate(frame - allLogosIn, fps, 0.3) : 0;

  return (
    <AbsoluteFill>
      <GradientBackground background={scene.background} />

      {/* Center label (only for small circular layouts) */}
      {burstStyle !== "grid-stagger" && logoCount <= 6 && (
        <div
          style={{
            position: "absolute",
            top: 100 + areaHeight / 2 - 50,
            left: 260 + areaWidth / 2 - 80,
            width: 160,
            height: 100,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            transform: `scale(${titleBounce})`,
            opacity: titleOpacity,
            zIndex: 5,
          }}
        >
          <span
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: "#2563EB",
              textAlign: "center",
              fontFamily: "'Noto Sans JP', 'Hiragino Sans', system-ui, sans-serif",
            }}
          >
            {"学べる"}
            <br />
            {"ツール"}
          </span>
        </div>
      )}

      {/* Logo area with rotation */}
      <div
        style={{
          position: "absolute",
          top: 100,
          left: 260,
          width: areaWidth,
          height: areaHeight,
          transform: `rotate(${layoutRotation}deg)`,
        }}
      >
        {scene.logos.map((logo, i) => {
          const delay = 90 + i * logoSpacing;

          // Pop + rotate entrance
          const scale = popIn(frame, fps, delay);
          const rotation = rotateIn(frame, fps, delay);
          const opacity = phaseOpacity(frame, delay, 20);

          // Continuous float after entrance
          const floatY = float(frame, fps, 4, 2.5 + i * 0.3);

          const pos = getLogoPosition(i, logoCount, burstStyle, areaWidth, areaHeight);

          const isCompact = logoCount > 6;
          const boxSize = isCompact ? 90 : 115;
          const imgSize = isCompact ? 68 : 90;
          const nameSize = isCompact ? 16 : 20;
          const containerW = isCompact ? 110 : 140;

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: pos.x - containerW / 2,
                top: pos.y - (boxSize + 30) / 2,
                width: containerW,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                transform: `scale(${scale}) rotate(${rotation}deg) translateY(${floatY}px)`,
                opacity,
              }}
            >
              <div
                style={{
                  width: boxSize,
                  height: boxSize,
                  borderRadius: isCompact ? 18 : 24,
                  background: "#FFFFFF",
                  boxShadow: "0 6px 24px rgba(0,0,0,0.12)",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  border: "2px solid rgba(37,99,235,0.1)",
                }}
              >
                <Img src={staticFile(logo.image)} style={{ width: imgSize, height: imgSize, objectFit: "contain" }} />
              </div>
              <span
                style={{
                  fontSize: nameSize,
                  fontWeight: 700,
                  color: "#1E293B",
                  textAlign: "center",
                  fontFamily: "'Noto Sans JP', 'Hiragino Sans', system-ui, sans-serif",
                  lineHeight: 1.2,
                }}
              >
                {logo.name}
              </span>
            </div>
          );
        })}
      </div>

      <SectionLabel label={scene.section} />
      <SubtitleBox text={scene.text} />
      {scene.audio && <Audio src={staticFile(scene.audio)} />}
    </AbsoluteFill>
  );
};
