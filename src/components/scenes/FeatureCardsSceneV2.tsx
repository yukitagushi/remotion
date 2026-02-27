import React from "react";
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Manrope";
import { SubtitleBox } from "../SubtitleBox";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "500", "700", "800"],
});

/* ===========================================
   ELECTRIC STUDIO — Feature Cards V2
   Based on frontend-slides HTML presentation
   Pattern: Colored card headers (amber/blue/green)
   with icon circles and descriptive body text
   =========================================== */

const C = {
  bg: "#f5f6fa",
  accent: "#4361ee",
  accentSoft: "rgba(67,97,238,0.08)",
  accentMid: "rgba(67,97,238,0.15)",
  text: "#0a0a0a",
  textSub: "#5a5a6e",
  border: "#dddde8",
  white: "#ffffff",
};

const CARD_THEMES = [
  {
    gradient: "linear-gradient(135deg, #FEF3C7, #FDE68A)",
    iconBg: "#F59E0B",
    titleColor: "#92400E",
  },
  {
    gradient: "linear-gradient(135deg, #DBEAFE, #BFDBFE)",
    iconBg: "#3B82F6",
    titleColor: "#1E3A8A",
  },
  {
    gradient: "linear-gradient(135deg, #D1FAE5, #A7F3D0)",
    iconBg: "#10B981",
    titleColor: "#064E3B",
  },
  {
    gradient: "linear-gradient(135deg, #EDE9FE, #DDD6FE)",
    iconBg: "#8B5CF6",
    titleColor: "#4C1D95",
  },
];

type FeatureItem = {
  title: string;
  description?: string;
  icon?: string;
  illustration?: string;
};

type Props = {
  scene: {
    text: string;
    audio: string;
    heading?: string;
    section?: string;
    features: FeatureItem[];
    illustration?: string;
    durationInFrames?: number;
  };
};

export const FeatureCardsSceneV2: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const totalFrames = scene.durationInFrames ?? durationInFrames;
  const s = (sec: number) => sec * fps;

  const sceneIn = interpolate(frame, [0, s(0.4)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sceneOut = interpolate(
    frame,
    [totalFrames - s(0.6), totalFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const headerSpring = spring({
    frame: frame - s(0.15),
    fps,
    config: { damping: 14, stiffness: 90, mass: 1 },
  });

  const features = scene.features;

  return (
    <AbsoluteFill
      style={{
        opacity: sceneIn * sceneOut,
        fontFamily,
        backgroundColor: C.bg,
      }}
    >
      {/* Dot grid pattern */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.04,
          backgroundImage: `radial-gradient(circle, ${C.accent} 1px, transparent 1px)`,
          backgroundSize: "24px 24px",
        }}
      />

      {/* Full layout: header + cards */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          gap: 28,
          padding: "40px 56px",
        }}
      >
        {/* Header area */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            opacity: headerSpring,
            transform: `translateY(${interpolate(headerSpring, [0, 1], [20, 0])}px)`,
          }}
        >
          {scene.section && (
            <div style={{ display: "inline-flex" }}>
              <div
                style={{
                  padding: "6px 18px",
                  borderRadius: 100,
                  backgroundColor: C.accentSoft,
                  border: `1px solid ${C.accentMid}`,
                  fontSize: 14,
                  fontWeight: 500,
                  color: C.accent,
                  letterSpacing: 1.5,
                  textTransform: "uppercase" as const,
                }}
              >
                {scene.section}
              </div>
            </div>
          )}
          <div
            style={{
              fontSize: 52,
              fontWeight: 800,
              color: C.text,
              lineHeight: 1.2,
              letterSpacing: -1.5,
            }}
          >
            {scene.heading}
          </div>
        </div>

        {/* Cards row */}
        <div
          style={{
            flex: 1,
            display: "flex",
            gap: 24,
            minHeight: 0,
          }}
        >
          {features.map((feat, i) => {
            const delay = s(0.45) + i * s(0.18);
            const cardSpring = spring({
              frame: frame - delay,
              fps,
              config: { damping: 12, stiffness: 110, mass: 0.8 },
            });
            const cardOp = interpolate(frame, [delay, delay + s(0.3)], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const cardScale = interpolate(cardSpring, [0, 1], [0.85, 1]);
            const theme = CARD_THEMES[i % CARD_THEMES.length];

            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  backgroundColor: C.white,
                  borderRadius: 24,
                  border: `1px solid ${C.border}`,
                  display: "flex",
                  flexDirection: "column",
                  boxShadow: "0 4px 24px rgba(0,0,0,0.04)",
                  opacity: cardOp,
                  transform: `scale(${cardScale})`,
                  overflow: "hidden",
                }}
              >
                {/* Colored header with icon */}
                <div
                  style={{
                    background: theme.gradient,
                    padding: "32px 36px",
                    display: "flex",
                    alignItems: "center",
                    gap: 20,
                  }}
                >
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: "50%",
                      backgroundColor: theme.iconBg,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      flexShrink: 0,
                      boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 24,
                        fontWeight: 800,
                        color: C.white,
                      }}
                    >
                      {feat.icon ?? String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 34,
                      fontWeight: 800,
                      color: theme.titleColor,
                      lineHeight: 1.2,
                    }}
                  >
                    {feat.title}
                  </div>
                </div>

                {/* Card body */}
                <div
                  style={{
                    padding: "28px 36px",
                    flex: 1,
                    display: "flex",
                    alignItems: "flex-start",
                  }}
                >
                  {feat.description && (
                    <div
                      style={{
                        fontSize: 24,
                        fontWeight: 400,
                        color: C.textSub,
                        lineHeight: 1.7,
                      }}
                    >
                      {feat.description}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <SubtitleBox text={scene.text} />
      {scene.audio && <Audio src={staticFile(scene.audio)} />}
    </AbsoluteFill>
  );
};
