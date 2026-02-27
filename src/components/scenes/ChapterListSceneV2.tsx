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
   ELECTRIC STUDIO — Chapter List V2
   Based on frontend-slides HTML presentation
   Pattern: Split layout — left title panel + right 2×3 grid
   Blue chapter cards with number + title + description
   =========================================== */

const C = {
  bg: "#f5f6fa",
  accent: "#4361ee",
  accentSoft: "rgba(67,97,238,0.08)",
  accentMid: "rgba(67,97,238,0.15)",
  text: "#0a0a0a",
  textSub: "#5a5a6e",
  white: "#ffffff",
  border: "#dddde8",
};

/* Card background colors — alternating blue shades */
const CARD_BG = [
  "#4361ee", // primary blue
  "#5a75f0", // lighter blue
  "#3451d1", // darker blue
  "#6b83f2", // soft blue
  "#4361ee", // primary blue
  "#5a75f0", // lighter blue
];

type ChapterItem = {
  title: string;
  description?: string;
  icon?: string;
  number?: number;
  color?: string;
};

type Props = {
  scene: {
    text: string;
    audio: string;
    chapters: ChapterItem[];
    heading?: string;
    animation?: string;
    section?: string;
    background?: string;
    durationInFrames?: number;
  };
};

export const ChapterListSceneV2: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const totalFrames = scene.durationInFrames ?? durationInFrames;
  const s = (sec: number) => sec * fps;

  // Scene envelope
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
    frame: frame - s(0.2),
    fps,
    config: { damping: 14, stiffness: 90, mass: 1 },
  });

  const lineW = interpolate(frame, [s(0.5), s(1.0)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const chapters = scene.chapters;
  const count = chapters.length;
  const rows = Math.ceil(count / 2);

  // English subtitle fade
  const subLabelOp = interpolate(frame, [s(1.5), s(2.0)], [0, 0.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Stats info at bottom of left panel
  const statsOp = interpolate(frame, [s(2.0), s(2.5)], [0, 0.7], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        opacity: sceneIn * sceneOut,
        fontFamily,
        backgroundColor: C.bg,
      }}
    >
      {/* Dot grid background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.04,
          backgroundImage: `radial-gradient(circle, ${C.accent} 1px, transparent 1px)`,
          backgroundSize: "24px 24px",
        }}
      />

      {/* ── Split Layout: Left title panel + Right card grid ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
        }}
      >
        {/* LEFT PANEL — Title area */}
        <div
          style={{
            flex: "0 0 420px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "40px 48px",
            gap: 12,
            opacity: headerSpring,
            transform: `translateY(${interpolate(headerSpring, [0, 1], [20, 0])}px)`,
          }}
        >
          {/* Section badge */}
          <div style={{ display: "inline-flex", marginBottom: 4 }}>
            <div
              style={{
                padding: "6px 18px",
                borderRadius: 100,
                backgroundColor: C.accentSoft,
                border: `1px solid ${C.accentMid}`,
                fontSize: 13,
                fontWeight: 500,
                color: C.accent,
                letterSpacing: 1.5,
                textTransform: "uppercase" as const,
              }}
            >
              {scene.section ?? "CURRICULUM"}
            </div>
          </div>

          {/* Main heading */}
          <div
            style={{
              fontSize: 48,
              fontWeight: 800,
              color: C.text,
              lineHeight: 1.25,
              letterSpacing: -1.5,
            }}
          >
            {scene.heading ?? "全6章で「知る」から\n「使いこなす」まで"}
          </div>

          {/* Accent line */}
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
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

          {/* English subtitle */}
          <div
            style={{
              fontSize: 14,
              fontWeight: 800,
              color: C.accent,
              letterSpacing: 2,
              marginTop: 16,
              opacity: subLabelOp,
              textTransform: "uppercase" as const,
              lineHeight: 1.6,
            }}
          >
            AI LEARNED IN
            <br />
            EACH CHAPTER
          </div>

          {/* Stats info */}
          <div
            style={{
              marginTop: 28,
              display: "flex",
              flexDirection: "column",
              gap: 6,
              opacity: statsOp,
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 500, color: C.textSub }}>
              全{count}章 ステップバイステップ
            </div>
            <div style={{ fontSize: 15, fontWeight: 500, color: C.textSub }}>
              基礎から実践まで体系的に学習
            </div>
          </div>
        </div>

        {/* RIGHT PANEL — 2×3 Card Grid */}
        <div
          style={{
            flex: 1,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gridTemplateRows: `repeat(${rows}, 1fr)`,
            gap: 12,
            padding: "24px 40px 24px 12px",
            alignContent: "center",
          }}
        >
          {chapters.map((ch, i) => {
            const delay = s(0.45) + i * s(0.12);
            const cardSpring = spring({
              frame: frame - delay,
              fps,
              config: { damping: 12, stiffness: 110, mass: 0.8 },
            });
            const cardOp = interpolate(frame, [delay, delay + s(0.3)], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const cardScale = interpolate(cardSpring, [0, 1], [0.9, 1]);

            const num = ch.number ?? i + 1;
            const bgColor = ch.color ?? CARD_BG[i % CARD_BG.length];

            return (
              <div
                key={i}
                style={{
                  backgroundColor: bgColor,
                  borderRadius: 16,
                  padding: "20px 24px",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 18,
                  opacity: cardOp,
                  transform: `scale(${cardScale})`,
                  boxShadow: "0 2px 12px rgba(67,97,238,0.15)",
                  overflow: "hidden",
                  position: "relative",
                }}
              >
                {/* Chapter number */}
                <div
                  style={{
                    fontSize: 44,
                    fontWeight: 800,
                    color: "rgba(255,255,255,0.2)",
                    lineHeight: 1,
                    flexShrink: 0,
                    minWidth: 55,
                    textAlign: "center",
                  }}
                >
                  {num}
                  <span style={{ fontSize: 16, display: "block", marginTop: 2 }}>
                    章
                  </span>
                </div>

                {/* Chapter content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 20,
                      fontWeight: 800,
                      color: C.white,
                      lineHeight: 1.3,
                      marginBottom: 6,
                    }}
                  >
                    {ch.title}
                  </div>
                  {ch.description && (
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 400,
                        color: "rgba(255,255,255,0.65)",
                        lineHeight: 1.5,
                      }}
                    >
                      {ch.description}
                    </div>
                  )}
                </div>

                {/* Decorative circle */}
                <div
                  style={{
                    position: "absolute",
                    right: -15,
                    bottom: -15,
                    width: 60,
                    height: 60,
                    borderRadius: "50%",
                    backgroundColor: "rgba(255,255,255,0.06)",
                  }}
                />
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
