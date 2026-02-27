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
   ELECTRIC STUDIO — CTA Scene V2
   Based on frontend-slides HTML presentation
   Pattern: Typographic Hero — dark bg, massive centered text,
   gradient glow, decorative lines, gradient CTA button
   =========================================== */

const C = {
  bg: "#0a0a0a",
  accent: "#4361ee",
  text: "#f8fafc",
  textSub: "#94a3b8",
  white: "#ffffff",
};

type Props = {
  scene: {
    text: string;
    audio: string;
    ctaText: string;
    ctaUrl?: string;
    contactInfo?: string;
    heading?: string;
    animation?: string;
    background?: string;
    durationInFrames?: number;
  };
};

export const CTASceneV2: React.FC<Props> = ({ scene }) => {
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

  const headingSpring = spring({
    frame: frame - s(0.3),
    fps,
    config: { damping: 14, stiffness: 80, mass: 1 },
  });

  const btnSpring = spring({
    frame: frame - s(1.0),
    fps,
    config: { damping: 10, stiffness: 100, mass: 0.8 },
  });

  // Subtle pulse on CTA button after it appears
  const btnPulse =
    frame > s(2.2)
      ? 1 + 0.015 * Math.sin((2 * Math.PI * (frame - s(2.2))) / s(1.5))
      : 1;

  const contactOp = interpolate(frame, [s(1.5), s(2.0)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Decorative lines animation
  const lineWidth = interpolate(frame, [s(0.5), s(1.5)], [0, 400], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Glow scale
  const glowScale = spring({
    frame: frame - s(0.1),
    fps,
    config: { damping: 8, stiffness: 40, mass: 1.5 },
  });

  return (
    <AbsoluteFill
      style={{
        opacity: sceneIn * sceneOut,
        fontFamily,
        backgroundColor: C.bg,
      }}
    >
      {/* Background radial glow */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 800,
          height: 800,
          marginLeft: -400,
          marginTop: -400,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(67,97,238,0.1) 0%, transparent 60%)`,
          transform: `scale(${glowScale})`,
        }}
      />

      {/* Decorative horizontal line — top */}
      <div
        style={{
          position: "absolute",
          top: 80,
          left: "50%",
          transform: "translateX(-50%)",
          width: lineWidth,
          height: 1,
          backgroundColor: "rgba(67,97,238,0.25)",
        }}
      />

      {/* Decorative horizontal line — bottom */}
      <div
        style={{
          position: "absolute",
          bottom: 80,
          left: "50%",
          transform: "translateX(-50%)",
          width: lineWidth,
          height: 1,
          backgroundColor: "rgba(67,97,238,0.25)",
        }}
      />

      {/* Content — centered typographic hero */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 40,
          padding: "0 120px",
        }}
      >
        {/* Massive heading */}
        <div
          style={{
            fontSize: 80,
            fontWeight: 800,
            color: C.text,
            textAlign: "center",
            lineHeight: 1.2,
            letterSpacing: -3,
            opacity: headingSpring,
            transform: `translateY(${interpolate(headingSpring, [0, 1], [40, 0])}px)`,
          }}
        >
          {scene.heading ?? scene.text}
        </div>

        {/* Gradient CTA button */}
        <div
          style={{
            opacity: btnSpring,
            transform: `scale(${interpolate(btnSpring, [0, 1], [0.8, 1]) * btnPulse})`,
          }}
        >
          <div
            style={{
              background: `linear-gradient(135deg, ${C.accent}, #8b5cf6)`,
              borderRadius: 20,
              padding: "24px 72px",
              boxShadow: "0 8px 32px rgba(67,97,238,0.35)",
            }}
          >
            <span
              style={{
                fontSize: 42,
                fontWeight: 800,
                color: C.white,
                letterSpacing: 0.5,
              }}
            >
              {scene.ctaText}
            </span>
          </div>
        </div>

        {/* Contact info */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            opacity: contactOp,
          }}
        >
          {scene.ctaUrl && (
            <div style={{ fontSize: 24, fontWeight: 400, color: C.textSub }}>
              {scene.ctaUrl}
            </div>
          )}
          {scene.contactInfo && (
            <div style={{ fontSize: 28, fontWeight: 500, color: C.textSub }}>
              {scene.contactInfo}
            </div>
          )}
        </div>
      </div>

      <SubtitleBox text={scene.text} />
      {scene.audio && <Audio src={staticFile(scene.audio)} />}
    </AbsoluteFill>
  );
};
