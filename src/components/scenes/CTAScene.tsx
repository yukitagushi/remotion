import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GradientBackground } from "../GradientBackground";
import { scaleIn, pulse, bounceIn, glow, slideInFromBottom, phaseOpacity, breathe } from "../../utils/animation";

type Props = {
  scene: {
    text: string;
    audio: string;
    ctaText: string;
    ctaUrl?: string;
    contactInfo?: string;
    animation?: string;
    background?: string;
    durationInFrames?: number;
  };
};

export const CTAScene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase 1: Sparkles begin (0-60)
  // Phase 2: Main text (60-240)
  const textScale = bounceIn(frame, fps, 60);
  const textOpacity = phaseOpacity(frame, 60, 30);
  const textBreathe = frame > 240 ? breathe(frame, fps, 0.01, 4) : 1;

  // Phase 3: CTA button (240-420)
  const btnScale = scaleIn(frame, fps, 240);
  const btnPulse = frame > 420 ? pulse(frame, fps) : 1;
  const btnGlow = glow(frame, fps, 1.5, 8, 32);
  const combinedBtnScale = btnScale * btnPulse;

  // Phase 4: URL (420-540)
  const urlY = slideInFromBottom(frame, fps, 420);
  const urlOpacity = phaseOpacity(frame, 420, 30);

  // Phase 5: Contact info (540-660)
  const contactY = slideInFromBottom(frame, fps, 540);
  const contactOpacity = phaseOpacity(frame, 540, 30);

  // More sparkles with staggered entrance
  const sparkles = Array.from({ length: 10 }, (_, i) => {
    const sparkleOpacity = phaseOpacity(frame, i * 6, 20);
    const angle = (i / 10) * Math.PI * 2 + frame * 0.025;
    const r = 200 + Math.sin(frame * 0.04 + i * 1.5) * 50;
    return {
      x: 960 + Math.cos(angle) * r,
      y: 440 + Math.sin(angle) * r * 0.6,
      size: 6 + Math.sin(frame * 0.1 + i) * 3,
      opacity: (0.4 + Math.sin(frame * 0.08 + i) * 0.3) * sparkleOpacity,
    };
  });

  return (
    <AbsoluteFill>
      <GradientBackground background={scene.background ?? "gradient-blue-green"} />

      {/* Sparkles */}
      {sparkles.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: s.x,
            top: s.y,
            width: s.size,
            height: s.size,
            borderRadius: "50%",
            background: "#FFFFFF",
            opacity: s.opacity,
            filter: "blur(1px)",
          }}
        />
      ))}

      {/* Content */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 36,
        }}
      >
        {/* Main text */}
        <div
          style={{
            fontSize: 56,
            fontWeight: 800,
            color: "#FFFFFF",
            textAlign: "center",
            padding: "0 100px",
            textShadow: "0 2px 16px rgba(0,0,0,0.2)",
            transform: `scale(${textScale * textBreathe})`,
            opacity: textOpacity,
            fontFamily: "'Noto Sans JP', 'Hiragino Sans', system-ui, sans-serif",
          }}
        >
          {scene.text}
        </div>

        {/* CTA button */}
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: 60,
            padding: "22px 64px",
            boxShadow: `0 8px 32px rgba(0,0,0,0.15), 0 0 ${btnGlow}px rgba(255,255,255,0.3)`,
            transform: `scale(${combinedBtnScale})`,
          }}
        >
          <span
            style={{
              fontSize: 44,
              fontWeight: 800,
              color: "#2563EB",
              fontFamily: "'Noto Sans JP', 'Hiragino Sans', system-ui, sans-serif",
            }}
          >
            {scene.ctaText}
          </span>
        </div>

        {/* URL */}
        {scene.ctaUrl && (
          <div
            style={{
              fontSize: 28,
              color: "rgba(255,255,255,0.7)",
              opacity: urlOpacity,
              transform: `translateY(${urlY}px)`,
              fontFamily: "system-ui, sans-serif",
            }}
          >
            {scene.ctaUrl}
          </div>
        )}

        {/* Contact info */}
        {scene.contactInfo && (
          <div
            style={{
              fontSize: 26,
              color: "rgba(255,255,255,0.6)",
              opacity: contactOpacity,
              transform: `translateY(${contactY}px)`,
              fontFamily: "'Noto Sans JP', 'Hiragino Sans', system-ui, sans-serif",
            }}
          >
            {scene.contactInfo}
          </div>
        )}
      </div>

      {scene.audio && <Audio src={staticFile(scene.audio)} />}
    </AbsoluteFill>
  );
};
