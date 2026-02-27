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
  weights: ["400", "500", "800"],
});

const C = {
  bg: "#f5f6fa",
  panelBg: "#eceef5",
  accent: "#4361ee",
  accentSoft: "rgba(67,97,238,0.08)",
  accentMid: "rgba(67,97,238,0.15)",
  text: "#111111",
  textSub: "#5a5a6e",
  textMuted: "#9999aa",
  border: "#dddde8",
};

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

export const TitleMotionSceneV2: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const totalFrames = scene.durationInFrames ?? durationInFrames;

  // ─── Timing helpers ───
  const s = (sec: number) => sec * fps;

  // ─── Scene envelope ───
  const sceneIn = interpolate(frame, [0, s(0.4)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sceneOut = interpolate(frame, [totalFrames - s(0.6), totalFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ─── Left panel ───
  const panelSpring = spring({
    frame: frame - s(0.1),
    fps,
    config: { damping: 15, stiffness: 90, mass: 1 },
  });
  const panelX = interpolate(panelSpring, [0, 1], [-250, 0]);

  // ─── Accent stripe (vertical, left panel border) ───
  const stripeH = interpolate(frame, [s(0.3), s(1.5)], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ─── Number "01" reveal ───
  const numClip = interpolate(frame, [s(0.5), s(1.2)], [100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ─── Badge ───
  const badgeSpring = spring({
    frame: frame - s(0.8),
    fps,
    config: { damping: 12, stiffness: 130, mass: 0.7 },
  });

  // ─── Title ───
  const titleSpring = spring({
    frame: frame - s(1.0),
    fps,
    config: { damping: 14, stiffness: 90, mass: 1 },
  });
  const titleY = interpolate(titleSpring, [0, 1], [40, 0]);
  const titleOp = interpolate(frame, [s(1.0), s(1.5)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ─── Decorative line ───
  const lineW = interpolate(frame, [s(1.6), s(2.3)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ─── Subtitle ───
  const subSpring = spring({
    frame: frame - s(2.0),
    fps,
    config: { damping: 14, stiffness: 90, mass: 1 },
  });
  const subY = interpolate(subSpring, [0, 1], [20, 0]);
  const subOp = interpolate(frame, [s(2.0), s(2.5)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ─── Decorative circles ───
  const c1 = spring({
    frame: frame - s(0.3),
    fps,
    config: { damping: 8, stiffness: 60, mass: 1.2 },
  });
  const c2 = spring({
    frame: frame - s(0.6),
    fps,
    config: { damping: 8, stiffness: 60, mass: 1.2 },
  });

  // ─── Bottom decorative bar ───
  const barW = interpolate(frame, [s(1.8), s(3.0)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ─── Subtle breathe ───
  const breathe =
    frame > s(3.5)
      ? 1 + 0.003 * Math.sin((2 * Math.PI * (frame - s(3.5))) / s(8))
      : 1;

  // Layout
  const leftW = 670;
  const btm = 165;

  return (
    <AbsoluteFill
      style={{
        opacity: sceneIn * sceneOut,
        fontFamily,
        backgroundColor: C.bg,
      }}
    >
      {/* ═══ Background layer ═══ */}

      {/* Large soft circle top-right */}
      <div
        style={{
          position: "absolute",
          right: -100,
          top: -160,
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${C.accentSoft} 0%, transparent 70%)`,
          transform: `scale(${c1})`,
        }}
      />
      {/* Small circle center-right */}
      <div
        style={{
          position: "absolute",
          right: 280,
          bottom: btm + 80,
          width: 260,
          height: 260,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${C.accentSoft} 0%, transparent 70%)`,
          transform: `scale(${c2})`,
        }}
      />

      {/* ═══ Left Panel ═══ */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: leftW,
          bottom: btm,
          backgroundColor: C.panelBg,
          transform: `translateX(${panelX}px)`,
          overflow: "hidden",
        }}
      >
        {/* Dot grid */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.1,
            backgroundImage: `radial-gradient(circle, ${C.accent} 1px, transparent 1px)`,
            backgroundSize: "16px 16px",
            backgroundPosition: "8px 8px",
          }}
        />

        {/* Large "01" */}
        <div
          style={{
            position: "absolute",
            top: 40,
            right: 20,
            fontSize: 320,
            fontWeight: 800,
            color: C.accent,
            opacity: 0.06,
            lineHeight: 0.85,
            letterSpacing: -12,
            clipPath: `inset(0 0 ${numClip}% 0)`,
          }}
        >
          01
        </div>

        {/* Vertical text */}
        <div
          style={{
            position: "absolute",
            left: 32,
            top: "50%",
            transform: "translateY(-50%) rotate(-90deg)",
            transformOrigin: "center center",
            fontSize: 11,
            fontWeight: 500,
            color: C.accent,
            letterSpacing: 4,
            opacity: subOp * 0.5,
            whiteSpace: "nowrap",
          }}
        >
          AI TRAINING PROGRAM
        </div>

        {/* Logo */}
        {scene.logo && (
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: `translate(-50%, -50%) scale(${spring({
                frame: frame - s(0.6),
                fps,
                config: { damping: 12, stiffness: 120, mass: 0.8 },
              })})`,
              opacity: interpolate(frame, [s(0.6), s(0.9)], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              zIndex: 2,
            }}
          >
            <Img
              src={staticFile(scene.logo)}
              style={{ height: 72, objectFit: "contain" }}
            />
          </div>
        )}

        {/* Bottom accent block */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 4,
            backgroundColor: C.accent,
            opacity: 0.15,
            transform: `scaleX(${barW})`,
            transformOrigin: "left",
          }}
        />
      </div>

      {/* ═══ Accent Stripe (divider) ═══ */}
      <div
        style={{
          position: "absolute",
          left: leftW,
          top: 0,
          width: 3,
          height: `${stripeH}%`,
          background: `linear-gradient(180deg, ${C.accent}, ${C.accent}88)`,
          zIndex: 10,
        }}
      />

      {/* ═══ Right content ═══ */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: leftW + 3,
          right: 0,
          bottom: btm,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingLeft: 52,
          paddingRight: 70,
          transform: `scale(${breathe})`,
          overflow: "hidden",
        }}
      >
        {/* Category badge */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 18,
            opacity: badgeSpring,
            transform: `translateY(${interpolate(badgeSpring, [0, 1], [12, 0])}px)`,
          }}
        >
          <div
            style={{
              padding: "4px 14px",
              borderRadius: 100,
              backgroundColor: C.accentSoft,
              border: `1px solid ${C.accentMid}`,
              fontSize: 12,
              fontWeight: 500,
              color: C.accent,
              letterSpacing: 1.5,
              textTransform: "uppercase" as const,
            }}
          >
            PROGRAM
          </div>
        </div>

        {/* Title */}
        <div
          style={{
            fontSize: 68,
            fontWeight: 800,
            color: C.text,
            lineHeight: 1.18,
            opacity: titleOp,
            transform: `translateY(${titleY}px)`,
            letterSpacing: -1.5,
            marginBottom: 14,
          }}
        >
          {scene.titleText}
        </div>

        {/* Accent line */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
          <div
            style={{
              width: 48 * lineW,
              height: 3,
              backgroundColor: C.accent,
              borderRadius: 2,
            }}
          />
          <div
            style={{
              width: 8 * lineW,
              height: 3,
              backgroundColor: C.accent,
              borderRadius: 2,
              opacity: 0.4,
            }}
          />
        </div>

        {/* Subtitle */}
        {scene.subtitle && (
          <div
            style={{
              fontSize: 26,
              fontWeight: 400,
              color: C.textSub,
              lineHeight: 1.65,
              opacity: subOp,
              transform: `translateY(${subY}px)`,
              maxWidth: 500,
            }}
          >
            {scene.subtitle}
          </div>
        )}
      </div>

      {/* ═══ Right edge nav dots ═══ */}
      <div
        style={{
          position: "absolute",
          right: 32,
          top: "50%",
          transform: "translateY(-50%)",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          opacity: subOp * 0.4,
        }}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            style={{
              width: i === 0 ? 6 : 4,
              height: i === 0 ? 18 : 4,
              borderRadius: i === 0 ? 3 : 2,
              backgroundColor: i === 0 ? C.accent : C.border,
              transition: "all 0.3s",
            }}
          />
        ))}
      </div>

      {/* ═══ Subtitle Box ═══ */}
      <SubtitleBox text={scene.text} />

      {/* ═══ Audio ═══ */}
      {scene.audio && <Audio src={staticFile(scene.audio)} />}
    </AbsoluteFill>
  );
};
