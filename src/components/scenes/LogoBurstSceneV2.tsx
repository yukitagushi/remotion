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
   ELECTRIC STUDIO — Logo Burst V2
   Based on frontend-slides HTML presentation
   Pattern: Centered heading + 3×2 tool grid
   White icon boxes with per-tool accent colors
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

/* Per-tool accent colors matching HTML presentation */
const TOOL_COLORS = [
  "#4361ee", // blue (ChatGPT)
  "#4361ee", // blue (Canva)
  "#F59E0B", // amber (Gamma)
  "#10B981", // green (NapkinAI)
  "#8B5CF6", // purple (NoLang)
  "#0a0a0a", // dark (Notion AI)
];

type LogoItem = { name: string; image?: string; icon?: string };

type Props = {
  scene: {
    text: string;
    audio: string;
    logos: LogoItem[];
    heading?: string;
    section?: string;
    background?: string;
    durationInFrames?: number;
  };
};

export const LogoBurstSceneV2: React.FC<Props> = ({ scene }) => {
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

  // Accent line draw
  const lineW = interpolate(frame, [s(0.5), s(1.0)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const logos = scene.logos;
  const cols = 3;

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

      {/* Full layout: header + grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 36,
          padding: "40px 80px",
        }}
      >
        {/* Heading group — centered */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            opacity: headerSpring,
            transform: `translateY(${interpolate(headerSpring, [0, 1], [20, 0])}px)`,
          }}
        >
          {/* Section badge */}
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
            {scene.section ?? "TOOLS"}
          </div>

          {/* Main heading */}
          <div
            style={{
              fontSize: 52,
              fontWeight: 800,
              color: C.text,
              letterSpacing: -1.5,
              textAlign: "center",
              lineHeight: 1.2,
            }}
          >
            {scene.heading ?? "主要AIツール"}
          </div>

          {/* Accent line */}
          <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
            <div
              style={{
                width: 50 * lineW,
                height: 4,
                backgroundColor: C.accent,
                borderRadius: 2,
              }}
            />
            <div
              style={{
                width: 12 * lineW,
                height: 4,
                backgroundColor: C.accent,
                borderRadius: 2,
                opacity: 0.4,
              }}
            />
          </div>
        </div>

        {/* Tool grid — 3 columns */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gap: 40,
            width: "min(90%, 960px)",
          }}
        >
          {logos.map((logo, i) => {
            const delay = s(0.5) + i * s(0.15);
            const logoSpring = spring({
              frame: frame - delay,
              fps,
              config: { damping: 12, stiffness: 120, mass: 0.8 },
            });
            const logoOp = interpolate(
              frame,
              [delay, delay + s(0.3)],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );
            const logoScale = interpolate(logoSpring, [0, 1], [0.85, 1]);
            const toolColor = TOOL_COLORS[i % TOOL_COLORS.length];

            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 16,
                  opacity: logoOp,
                  transform: `scale(${logoScale})`,
                }}
              >
                {/* Icon box — white card with shadow */}
                <div
                  style={{
                    width: 120,
                    height: 120,
                    borderRadius: 24,
                    backgroundColor: C.white,
                    border: `1px solid ${C.border}`,
                    boxShadow: "0 4px 16px rgba(0,0,0,0.05)",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {logo.image ? (
                    <img
                      src={staticFile(logo.image)}
                      style={{
                        width: 80,
                        height: 80,
                        objectFit: "contain",
                      }}
                    />
                  ) : (
                    <span
                      style={{
                        fontSize: 48,
                        fontWeight: 800,
                        color: toolColor,
                      }}
                    >
                      {logo.icon ?? logo.name.charAt(0)}
                    </span>
                  )}
                </div>

                {/* Tool name */}
                <span
                  style={{
                    fontSize: 22,
                    fontWeight: 500,
                    color: C.textSub,
                    textAlign: "center",
                  }}
                >
                  {logo.name}
                </span>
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
