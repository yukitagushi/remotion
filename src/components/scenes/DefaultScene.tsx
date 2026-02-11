import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { GradientBackground } from "../GradientBackground";
import { SubtitleBox } from "../SubtitleBox";
import { scaleIn, slideAndFade, zoomSlow, glow, bounceIn, float, phaseOpacity } from "../../utils/animation";

type Props = {
  scene: {
    text: string;
    audio: string;
    image?: string;
    section?: string;
    background?: string;
    highlight?: { text: string; sound: string };
    accent?: string;
    durationInFrames?: number;
  };
};

export const DefaultScene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: seqDuration } = useVideoConfig();
  const totalFrames = scene.durationInFrames ?? seqDuration;

  // Phase 1: Accent bar (0-60)
  const accentWidth = interpolate(frame, [0, 60], [0, 200], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Phase 2: Section badge (30-120)
  const sectionBounce = bounceIn(frame, fps, 30);
  const sectionOpacity = phaseOpacity(frame, 30, 20);

  // Phase 3: Image entrance (90-210)
  const imgAnim = slideAndFade(frame, fps, 90, "bottom");

  // Phase 4-6: Extended Ken Burns (210 to totalFrames)
  const kenBurnsStart = 210;
  const kenBurns = frame > kenBurnsStart ? zoomSlow(frame - kenBurnsStart, totalFrames - kenBurnsStart, 1.0, 1.12) : 1.0;

  // Pan with direction change at 60%
  const midPoint = totalFrames * 0.6;
  const panX = interpolate(frame, [kenBurnsStart, midPoint, totalFrames], [-15, 15, 5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panY = interpolate(frame, [kenBurnsStart, totalFrames], [0, -10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Phase 5: Highlight at ~60% of total
  const highlightDelay = Math.floor(totalFrames * 0.6);
  const highlightScale = scaleIn(frame, fps, highlightDelay);
  const highlightGlow = glow(frame, fps, 2, 0, 16);

  // Decorative floating particles
  const particles = Array.from({ length: 5 }, (_, i) => ({
    x: 100 + i * 350 + Math.sin(frame * 0.02 + i * 1.2) * 30,
    y: 80 + float(frame, fps, 8 + i * 2, 4 + i * 0.5),
    size: 4 + Math.sin(frame * 0.05 + i) * 2,
    opacity: 0.15 + Math.sin(frame * 0.04 + i * 0.8) * 0.1,
  }));

  // Image shadow animation
  const shadowSpread = interpolate(frame, [90, totalFrames], [20, 45], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shadowOpacity = 0.15 + Math.sin(frame * 0.03) * 0.05;

  return (
    <AbsoluteFill>
      <GradientBackground background={scene.background} />

      {/* Decorative particles */}
      {particles.map((p, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: p.x,
            top: p.y,
            width: p.size,
            height: p.size,
            borderRadius: "50%",
            background: scene.accent ?? "#2563EB",
            opacity: p.opacity,
            filter: "blur(1px)",
            zIndex: 1,
          }}
        />
      ))}

      {/* Animated accent bar */}
      <div
        style={{
          position: "absolute",
          top: 50,
          left: "50%",
          marginLeft: -accentWidth / 2,
          width: accentWidth,
          height: 3,
          background: `linear-gradient(90deg, transparent, ${scene.accent ?? "#2563EB"}, transparent)`,
          borderRadius: 2,
          zIndex: 2,
        }}
      />

      {/* Section title with bounce */}
      {scene.section && (
        <div
          style={{
            position: "absolute",
            top: 64,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            zIndex: 3,
            transform: `scale(${sectionBounce})`,
            opacity: sectionOpacity,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #2563EB, #1D4ED8)",
              padding: "8px 32px",
              borderRadius: 20,
              boxShadow: "0 4px 16px rgba(37,99,235,0.25)",
            }}
          >
            <span
              style={{
                fontSize: 26,
                fontWeight: 700,
                color: "#FFFFFF",
                fontFamily: "'Noto Sans JP', 'Hiragino Sans', system-ui, sans-serif",
              }}
            >
              {scene.section}
            </span>
          </div>
        </div>
      )}

      {/* Image with Ken Burns + pan */}
      {scene.image && (
        <div
          style={{
            position: "absolute",
            top: scene.section ? 110 : 60,
            left: 0,
            right: 0,
            bottom: 180,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            opacity: imgAnim.opacity,
            transform: `translateY(${imgAnim.translateY}px)`,
          }}
        >
          <div
            style={{
              transform: `scale(${kenBurns}) translate(${panX}px, ${panY}px)`,
              borderRadius: 20,
              overflow: "hidden",
              border: "4px solid rgba(255,255,255,0.95)",
              boxShadow: `0 ${shadowSpread / 2}px ${shadowSpread}px rgba(0,0,0,${shadowOpacity})`,
            }}
          >
            <Img
              src={staticFile(scene.image)}
              style={{ maxWidth: 1400, maxHeight: 580, objectFit: "contain" }}
            />
          </div>
        </div>
      )}

      {/* Highlight badge */}
      {scene.highlight && (
        <div
          style={{
            position: "absolute",
            bottom: 165,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${highlightScale})`,
          }}
        >
          <div
            style={{
              background: "rgba(255,210,0,0.92)",
              padding: "12px 40px",
              borderRadius: 16,
              boxShadow: `0 0 ${highlightGlow}px rgba(255,210,0,0.6)`,
            }}
          >
            <span
              style={{
                fontSize: 56,
                fontWeight: 900,
                color: "#1E293B",
                fontFamily: "'Noto Sans JP', 'Hiragino Sans', system-ui, sans-serif",
              }}
            >
              {scene.highlight.text}
            </span>
          </div>
        </div>
      )}

      <SubtitleBox text={scene.text} />
      {scene.audio && <Audio src={staticFile(scene.audio)} />}
      {scene.highlight?.sound && <Audio src={staticFile(`se_${scene.highlight.sound}.mp3`)} />}
    </AbsoluteFill>
  );
};
