import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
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
   ELECTRIC STUDIO — Default Scene V2
   Based on frontend-slides HTML presentation
   Pattern: 2-column with accent visual or full-width with vertical accent
   =========================================== */

const C = {
  bg: "#f5f6fa",
  accent: "#4361ee",
  accentSoft: "rgba(67,97,238,0.08)",
  accentMid: "rgba(67,97,238,0.15)",
  accentGlow: "rgba(67,97,238,0.25)",
  text: "#0a0a0a",
  textSub: "#5a5a6e",
  textMuted: "#9999aa",
  border: "#dddde8",
  white: "#ffffff",
  green: "#10B981",
};

type Props = {
  scene: {
    text: string;
    audio: string;
    image?: string;
    illustration?: string;
    section?: string;
    heading?: string;
    bullets?: string[];
    highlight?: { text: string; sound?: string };
    background?: string;
    durationInFrames?: number;
  };
};

export const DefaultSceneV2: React.FC<Props> = ({ scene }) => {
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

  const hasBullets = scene.bullets && scene.bullets.length > 0;
  const hasVisual = !!(scene.image || scene.illustration);
  const isOutcome = scene.section === "OUTCOME";
  const isCaseStudy = scene.section === "CASE STUDY";

  // Dark theme for case study
  const isDark = isCaseStudy;
  const bgColor = isDark ? "#0a0a0a" : C.bg;
  const headingColor = isDark ? "#f8fafc" : C.text;
  const bulletColor = isDark ? "rgba(255,255,255,0.75)" : C.textSub;
  const bulletDotColor = isDark ? "rgba(255,255,255,0.5)" : C.accent;
  const badgeBg = isDark ? "rgba(67,97,238,0.2)" : C.accentSoft;
  const badgeBorder = isDark ? "rgba(67,97,238,0.3)" : C.accentMid;
  const badgeText = isDark ? "#818cf8" : C.accent;

  // Springs
  const badgeSpring = spring({
    frame: frame - s(0.15),
    fps,
    config: { damping: 12, stiffness: 130, mass: 0.7 },
  });

  const headingSpring = spring({
    frame: frame - s(0.3),
    fps,
    config: { damping: 14, stiffness: 90, mass: 1 },
  });
  const headingY = interpolate(headingSpring, [0, 1], [30, 0]);

  const lineW = interpolate(frame, [s(0.6), s(1.1)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const visualSpring = spring({
    frame: frame - s(0.4),
    fps,
    config: { damping: 10, stiffness: 80, mass: 0.8 },
  });

  // Case study big metric animation
  const metricSpring = spring({
    frame: frame - s(0.2),
    fps,
    config: { damping: 12, stiffness: 80, mass: 1 },
  });

  return (
    <AbsoluteFill
      style={{
        opacity: sceneIn * sceneOut,
        fontFamily,
        backgroundColor: bgColor,
      }}
    >
      {/* Dot grid pattern (light theme) */}
      {!isDark && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.04,
            backgroundImage: `radial-gradient(circle, ${C.accent} 1px, transparent 1px)`,
            backgroundSize: "24px 24px",
          }}
        />
      )}

      {/* Vertical accent bar (case study / full width) */}
      {(isDark || !hasVisual) && (
        <div
          style={{
            position: "absolute",
            left: 56,
            top: "15%",
            width: 4,
            height: `${interpolate(frame, [s(0.3), s(1.5)], [0, 70], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}%`,
            background: isDark
              ? `linear-gradient(180deg, ${C.accent}, rgba(67,97,238,0.2))`
              : `linear-gradient(180deg, ${C.accent}, ${C.accent}44)`,
            borderRadius: 2,
          }}
        />
      )}

      {/* Main layout */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          padding: hasVisual ? "0 60px" : isDark ? "0 80px 0 100px" : "0 80px 0 100px",
          gap: hasVisual ? 48 : 0,
        }}
      >
        {/* Text column */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 16,
          }}
        >
          {/* Case study: Big metric number */}
          {isCaseStudy && scene.heading && (
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 8,
                opacity: metricSpring,
                transform: `translateY(${interpolate(metricSpring, [0, 1], [40, 0])}px)`,
              }}
            >
              <span
                style={{
                  fontSize: 140,
                  fontWeight: 800,
                  color: C.accent,
                  lineHeight: 1,
                }}
              >
                75
              </span>
              <span
                style={{
                  fontSize: 44,
                  fontWeight: 500,
                  color: "#94a3b8",
                }}
              >
                %
              </span>
            </div>
          )}

          {/* Section badge */}
          {scene.section && (
            <div
              style={{
                display: "inline-flex",
                opacity: badgeSpring,
                transform: `translateY(${interpolate(badgeSpring, [0, 1], [12, 0])}px)`,
              }}
            >
              <div
                style={{
                  padding: "6px 18px",
                  borderRadius: 100,
                  backgroundColor: badgeBg,
                  border: `1px solid ${badgeBorder}`,
                  fontSize: 14,
                  fontWeight: 500,
                  color: badgeText,
                  letterSpacing: 1.5,
                  textTransform: "uppercase" as const,
                }}
              >
                {scene.section}
              </div>
            </div>
          )}

          {/* Heading — assertion style */}
          {scene.heading && (
            <div
              style={{
                fontSize: hasVisual ? 52 : 58,
                fontWeight: 800,
                color: headingColor,
                lineHeight: 1.25,
                letterSpacing: -1.5,
                opacity: headingSpring,
                transform: `translateY(${headingY}px)`,
              }}
            >
              {scene.heading}
            </div>
          )}

          {/* Accent line */}
          <div style={{ display: "flex", gap: 8 }}>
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

          {/* Bullets */}
          {hasBullets &&
            scene.bullets!.map((bullet, i) => {
              const bulletDelay = s(0.9) + i * s(0.25);
              const bulletSpring = spring({
                frame: frame - bulletDelay,
                fps,
                config: { damping: 14, stiffness: 100, mass: 0.8 },
              });
              const bulletX = interpolate(bulletSpring, [0, 1], [25, 0]);
              const bulletOp = interpolate(
                frame,
                [bulletDelay, bulletDelay + s(0.3)],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
              );

              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 14,
                    opacity: bulletOp,
                    transform: `translateX(${bulletX}px)`,
                  }}
                >
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      backgroundColor: bulletDotColor,
                      marginTop: 14,
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      fontSize: hasVisual ? 28 : 32,
                      fontWeight: 400,
                      color: bulletColor,
                      lineHeight: 1.6,
                    }}
                  >
                    {bullet}
                  </span>
                </div>
              );
            })}

          {/* Highlight badge */}
          {scene.highlight && (
            <div
              style={{
                marginTop: 12,
                opacity: interpolate(
                  frame,
                  [s(2.0), s(2.5)],
                  [0, 1],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
                ),
                transform: `scale(${spring({
                  frame: frame - s(2.0),
                  fps,
                  config: { damping: 12, stiffness: 120, mass: 0.8 },
                })})`,
                transformOrigin: "left center",
              }}
            >
              <div
                style={{
                  display: "inline-flex",
                  padding: "12px 32px",
                  background: isDark
                    ? `linear-gradient(135deg, ${C.accent}, #8b5cf6)`
                    : C.accent,
                  borderRadius: 12,
                }}
              >
                <span
                  style={{
                    fontSize: 30,
                    fontWeight: 800,
                    color: C.white,
                  }}
                >
                  {scene.highlight.text}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Visual column (right) — icon circle or illustration */}
        {hasVisual && (
          <div
            style={{
              flex: "0 0 420px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              opacity: interpolate(frame, [s(0.4), s(0.8)], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `scale(${visualSpring})`,
            }}
          >
            {scene.illustration ? (
              <Img
                src={staticFile(scene.illustration)}
                style={{
                  width: 400,
                  height: 400,
                  objectFit: "contain",
                }}
              />
            ) : scene.image ? (
              <div
                style={{
                  borderRadius: 16,
                  overflow: "hidden",
                  border: `1px solid ${C.border}`,
                  boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
                }}
              >
                <Img
                  src={staticFile(scene.image)}
                  style={{
                    maxWidth: 400,
                    maxHeight: 400,
                    objectFit: "contain",
                  }}
                />
              </div>
            ) : null}
          </div>
        )}

        {/* Outcome visual: big 40% circle */}
        {isOutcome && !hasVisual && (
          <div
            style={{
              flex: "0 0 380px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              opacity: interpolate(frame, [s(0.5), s(1.0)], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `scale(${spring({
                frame: frame - s(0.5),
                fps,
                config: { damping: 10, stiffness: 80, mass: 1 },
              })})`,
            }}
          >
            <div
              style={{
                width: 280,
                height: 280,
                borderRadius: "50%",
                background: `linear-gradient(135deg, rgba(16,185,129,0.1), rgba(16,185,129,0.02))`,
                border: `2px solid rgba(16,185,129,0.15)`,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontSize: 100,
                  fontWeight: 800,
                  color: C.green,
                  lineHeight: 1,
                }}
              >
                40%
              </span>
            </div>
          </div>
        )}
      </div>

      <SubtitleBox text={scene.text} />
      {scene.audio && <Audio src={staticFile(scene.audio)} />}
      {scene.highlight?.sound && (
        <Audio src={staticFile(`se_${scene.highlight.sound}.mp3`)} />
      )}
    </AbsoluteFill>
  );
};
