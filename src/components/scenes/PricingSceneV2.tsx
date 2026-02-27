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
   ELECTRIC STUDIO — Pricing Scene V2
   Based on frontend-slides HTML presentation
   Pattern: Centered heading + 3 pricing cards
   Recommended card: accent bg, elevated, amber badge
   =========================================== */

const C = {
  bg: "#f5f6fa",
  accent: "#4361ee",
  accentSoft: "rgba(67,97,238,0.08)",
  accentMid: "rgba(67,97,238,0.15)",
  text: "#0a0a0a",
  textSub: "#5a5a6e",
  textMuted: "#9999aa",
  border: "#dddde8",
  white: "#ffffff",
  amber: "#F59E0B",
};

type PlanItem = {
  name: string;
  price: string;
  period?: string;
  features: string[];
  recommended?: boolean;
};

type Props = {
  scene: {
    text: string;
    audio: string;
    heading?: string;
    section?: string;
    plans: PlanItem[];
    illustration?: string;
    durationInFrames?: number;
  };
};

export const PricingSceneV2: React.FC<Props> = ({ scene }) => {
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
  const lineW = interpolate(frame, [s(0.4), s(0.9)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const plans = scene.plans;

  return (
    <AbsoluteFill
      style={{
        opacity: sceneIn * sceneOut,
        fontFamily,
        backgroundColor: C.bg,
      }}
    >
      {/* Dot grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.04,
          backgroundImage: `radial-gradient(circle, ${C.accent} 1px, transparent 1px)`,
          backgroundSize: "24px 24px",
        }}
      />

      {/* Full layout: heading + cards */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 28,
          padding: "40px 56px",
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
            {scene.heading ?? "料金プラン"}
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

        {/* Pricing cards row */}
        <div
          style={{
            flex: 1,
            display: "flex",
            justifyContent: "center",
            alignItems: "stretch",
            gap: 24,
            width: "100%",
            maxWidth: 1200,
            minHeight: 0,
          }}
        >
          {plans.map((plan, i) => {
            const delay = s(0.5) + i * s(0.2);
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
            const isRec = plan.recommended;

            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  backgroundColor: isRec ? C.accent : C.white,
                  borderRadius: 22,
                  border: isRec ? "none" : `1px solid ${C.border}`,
                  padding: "36px 40px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 18,
                  boxShadow: isRec
                    ? "0 8px 32px rgba(67,97,238,0.2)"
                    : "0 2px 12px rgba(0,0,0,0.03)",
                  opacity: cardOp,
                  transform: `scale(${cardScale})${isRec ? " translateY(-4px)" : ""}`,
                  position: "relative",
                }}
              >
                {/* Recommended badge */}
                {isRec && (
                  <div
                    style={{
                      position: "absolute",
                      top: -16,
                      left: "50%",
                      transform: "translateX(-50%)",
                      padding: "4px 16px",
                      borderRadius: 100,
                      backgroundColor: C.amber,
                      fontSize: 13,
                      fontWeight: 800,
                      color: C.white,
                      letterSpacing: 1,
                      whiteSpace: "nowrap" as const,
                    }}
                  >
                    RECOMMENDED
                  </div>
                )}

                {/* Plan name */}
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 500,
                    color: isRec ? "rgba(255,255,255,0.7)" : C.textMuted,
                    letterSpacing: 1,
                    textTransform: "uppercase" as const,
                  }}
                >
                  {plan.name}
                </div>

                {/* Price */}
                <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                  <span
                    style={{
                      fontSize: 48,
                      fontWeight: 800,
                      color: isRec ? C.white : C.text,
                      lineHeight: 1,
                    }}
                  >
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span
                      style={{
                        fontSize: 20,
                        fontWeight: 400,
                        color: isRec ? "rgba(255,255,255,0.6)" : C.textMuted,
                      }}
                    >
                      {plan.period}
                    </span>
                  )}
                </div>

                {/* Divider */}
                <div
                  style={{
                    width: "100%",
                    height: 1,
                    backgroundColor: isRec ? "rgba(255,255,255,0.2)" : C.border,
                  }}
                />

                {/* Features */}
                <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
                  {plan.features.map((feat, j) => (
                    <div
                      key={j}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                      }}
                    >
                      <div
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          backgroundColor: isRec ? "rgba(255,255,255,0.5)" : C.accent,
                          flexShrink: 0,
                        }}
                      />
                      <span
                        style={{
                          fontSize: 20,
                          fontWeight: 400,
                          color: isRec ? "rgba(255,255,255,0.9)" : C.textSub,
                          lineHeight: 1.5,
                        }}
                      >
                        {feat}
                      </span>
                    </div>
                  ))}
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
