import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { GradientBackground } from "../GradientBackground";
import { SubtitleBox } from "../SubtitleBox";
import { fadeIn, scaleIn, slideInFromBottom, bounceIn, glow, phaseOpacity, breathe, drawLine } from "../../utils/animation";

type Props = {
  scene: {
    text: string;
    audio: string;
    titleText: string;
    subtitle?: string;
    logo?: string;
    animation?: string;
    background?: string;
    durationInFrames?: number;
  };
};

export const TitleMotionScene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const totalFrames = scene.durationInFrames ?? durationInFrames;

  // Phase 1: Scene fade-in (0-30)
  const sceneOpacity = fadeIn(frame, fps, 30);

  // Phase 2: Logo entrance (60-150)
  const logoBounce = bounceIn(frame, fps, 60);
  const logoOpacity = phaseOpacity(frame, 60, 20);

  // Phase 3: Title text (120-240)
  const titleScale = scaleIn(frame, fps, 120);
  const titleOpacity = phaseOpacity(frame, 120, 30);
  const titleGlow = glow(frame, fps, 3, 4, 20);

  // Phase 4: Decorative line draw (200-300)
  const lineProgress = drawLine(frame, 200, 100);

  // Phase 5: Subtitle slide-in (270-420)
  const subtitleY = slideInFromBottom(frame, fps, 270);
  const subtitleOpacity = phaseOpacity(frame, 270, 30);

  // Phase 6: Ken Burns zoom (300-700)
  const kbScale = interpolate(frame, [300, 700], [1.0, 1.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const kbPanX = interpolate(frame, [300, 700], [0, 15], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const kbPanY = interpolate(frame, [300, 700], [0, -8], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Phase 7: Breathe effect (continuous after 600)
  const titleBreathe = frame > 600 ? breathe(frame, fps, 0.015, 5) : 1;

  // Particles with expanding radius
  const particleRadiusMultiplier = interpolate(frame, [0, 90], [0.3, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const particles = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2;
    const radius = (280 + Math.sin(frame * 0.05 + i) * 40) * particleRadiusMultiplier;
    return {
      x: Math.cos(angle + frame * 0.006) * radius,
      y: Math.sin(angle + frame * 0.006) * radius,
      size: 4 + Math.sin(frame * 0.1 + i * 2) * 2,
      opacity: (0.3 + Math.sin(frame * 0.08 + i) * 0.2) * sceneOpacity,
    };
  });

  // Fade out near end
  const fadeOutOpacity = interpolate(frame, [totalFrames - 20, totalFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: sceneOpacity * fadeOutOpacity }}>
      <GradientBackground background={scene.background ?? "gradient-blue-green"} />

      {/* Orbiting particles */}
      {particles.map((p, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 960 + p.x,
            top: 400 + p.y,
            width: p.size,
            height: p.size,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.6)",
            opacity: p.opacity,
            filter: "blur(1px)",
          }}
        />
      ))}

      {/* Ken Burns wrapper for main content */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 180,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 24,
          transform: `scale(${kbScale * titleBreathe}) translate(${kbPanX}px, ${kbPanY}px)`,
        }}
      >
        {/* Logo */}
        {scene.logo && (
          <div
            style={{
              opacity: logoOpacity,
              transform: `scale(${logoBounce})`,
              marginBottom: 16,
            }}
          >
            <Img src={staticFile(scene.logo)} style={{ height: 100, objectFit: "contain" }} />
          </div>
        )}

        {/* Title text */}
        <div
          style={{
            fontSize: 88,
            fontWeight: 900,
            color: "#FFFFFF",
            textShadow: `0 4px 24px rgba(0,0,0,0.3), 0 0 ${titleGlow}px rgba(255,255,255,0.3)`,
            textAlign: "center",
            padding: "0 80px",
            transform: `scale(${titleScale})`,
            opacity: titleOpacity,
            fontFamily: "'Noto Sans JP', 'Hiragino Sans', system-ui, sans-serif",
          }}
        >
          {scene.titleText}
        </div>

        {/* Decorative line (draws from center) */}
        <div
          style={{
            width: 200 * lineProgress,
            height: 4,
            background: "linear-gradient(90deg, transparent, #FFFFFF, transparent)",
            borderRadius: 2,
          }}
        />

        {/* Subtitle */}
        {scene.subtitle && (
          <div
            style={{
              fontSize: 40,
              fontWeight: 500,
              color: "rgba(255,255,255,0.9)",
              textAlign: "center",
              padding: "0 120px",
              transform: `translateY(${subtitleY}px)`,
              opacity: subtitleOpacity,
              fontFamily: "'Noto Sans JP', 'Hiragino Sans', system-ui, sans-serif",
            }}
          >
            {scene.subtitle}
          </div>
        )}
      </div>

      <SubtitleBox text={scene.text} />
      {scene.audio && <Audio src={staticFile(scene.audio)} />}
    </AbsoluteFill>
  );
};
