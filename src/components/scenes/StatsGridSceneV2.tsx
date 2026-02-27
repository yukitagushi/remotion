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
   ELECTRIC STUDIO — Stats Grid V2
   Based on frontend-slides HTML presentation
   Pattern: Big Number Hero on dark background
   Glass-card stat blocks, count-up animation
   =========================================== */

const C = {
  bg: "#0a0a0a",
  accent: "#4361ee",
  accentLight: "#818cf8",
  text: "#f8fafc",
  textSub: "#94a3b8",
  white: "#ffffff",
  cardBg: "rgba(255,255,255,0.04)",
  cardBorder: "rgba(255,255,255,0.08)",
};

type StatItem = { value: string; label: string; suffix?: string };

type Props = {
  scene: {
    text: string;
    audio: string;
    heading?: string;
    section?: string;
    stats: StatItem[];
    illustration?: string;
    highlight?: { text: string; sound?: string };
    durationInFrames?: number;
  };
};

export const StatsGridSceneV2: React.FC<Props> = ({ scene }) => {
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
    frame: frame - s(0.2),
    fps,
    config: { damping: 14, stiffness: 90, mass: 1 },
  });

  const stats = scene.stats;

  return (
    <AbsoluteFill
      style={{
        opacity: sceneIn * sceneOut,
        fontFamily,
        backgroundColor: C.bg,
      }}
    >
      {/* Background glow */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "35%",
          width: 800,
          height: 800,
          marginLeft: -400,
          marginTop: -400,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(67,97,238,0.12) 0%, transparent 65%)`,
          transform: `scale(${spring({
            frame: frame - s(0.2),
            fps,
            config: { damping: 8, stiffness: 40, mass: 1.5 },
          })})`,
        }}
      />

      {/* Content layout */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "0 80px",
          gap: 36,
        }}
      >
        {/* Section badge + Heading */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
            opacity: headerSpring,
            transform: `translateY(${interpolate(headerSpring, [0, 1], [20, 0])}px)`,
          }}
        >
          {scene.section && (
            <div
              style={{
                padding: "6px 18px",
                borderRadius: 100,
                backgroundColor: "rgba(67,97,238,0.2)",
                border: "1px solid rgba(67,97,238,0.3)",
                fontSize: 14,
                fontWeight: 500,
                color: C.accentLight,
                letterSpacing: 1.5,
                textTransform: "uppercase" as const,
              }}
            >
              {scene.section}
            </div>
          )}
          <div
            style={{
              fontSize: 48,
              fontWeight: 800,
              color: C.text,
              letterSpacing: -1.5,
              textAlign: "center",
              lineHeight: 1.25,
            }}
          >
            {scene.heading ?? "実績データ"}
          </div>
        </div>

        {/* Stat blocks row */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-end",
            gap: 48,
            width: "100%",
          }}
        >
          {stats.map((stat, i) => {
            const delay = s(0.6) + i * s(0.25);
            const numSpring = spring({
              frame: frame - delay,
              fps,
              config: { damping: 10, stiffness: 80, mass: 0.8 },
            });
            const numOp = interpolate(frame, [delay, delay + s(0.3)], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            // Count-up animation
            const countUp = interpolate(
              frame,
              [delay, delay + s(1.2)],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );
            const numericValue = parseFloat(stat.value.replace(/[^0-9.]/g, ""));
            const displayNum = isNaN(numericValue)
              ? stat.value
              : Math.round(numericValue * countUp).toString();

            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 10,
                  opacity: numOp,
                  transform: `scale(${interpolate(numSpring, [0, 1], [0.7, 1])})`,
                  padding: "28px 36px",
                  backgroundColor: C.cardBg,
                  border: `1px solid ${C.cardBorder}`,
                  borderRadius: 20,
                  minWidth: 260,
                }}
              >
                {/* Big number */}
                <div
                  style={{
                    fontSize: 110,
                    fontWeight: 800,
                    color: C.accent,
                    lineHeight: 1,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {displayNum}
                  {stat.suffix && (
                    <span
                      style={{
                        fontSize: 36,
                        fontWeight: 500,
                        color: C.textSub,
                      }}
                    >
                      {stat.suffix}
                    </span>
                  )}
                </div>

                {/* Label */}
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 500,
                    color: C.textSub,
                    letterSpacing: 1,
                    textTransform: "uppercase" as const,
                  }}
                >
                  {stat.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* Highlight gradient badge */}
        {scene.highlight && (
          <div
            style={{
              marginTop: 4,
              opacity: interpolate(frame, [s(2.5), s(3.0)], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `scale(${spring({
                frame: frame - s(2.5),
                fps,
                config: { damping: 12, stiffness: 120, mass: 0.8 },
              })})`,
            }}
          >
            <div
              style={{
                display: "inline-flex",
                padding: "14px 36px",
                background: `linear-gradient(135deg, ${C.accent}, #8b5cf6)`,
                borderRadius: 14,
              }}
            >
              <span style={{ fontSize: 30, fontWeight: 800, color: C.white }}>
                {scene.highlight.text}
              </span>
            </div>
          </div>
        )}
      </div>

      <SubtitleBox text={scene.text} />
      {scene.audio && <Audio src={staticFile(scene.audio)} />}
    </AbsoluteFill>
  );
};
