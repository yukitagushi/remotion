import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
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
  accent: "#4361ee",
  accentSoft: "rgba(67,97,238,0.08)",
  accentMid: "rgba(67,97,238,0.15)",
  text: "#111111",
  textSub: "#5a5a6e",
  border: "#dddde8",
  white: "#ffffff",
};

const EMOTION_ACCENT: Record<string, string> = {
  neutral: "#94A3B8",
  excited: "#F59E0B",
  worried: "#EF4444",
  impressed: "#3B82F6",
  angry: "#DC2626",
  thinking: "#8B5CF6",
};

type DialogueItem = {
  speaker: string;
  avatar?: string;
  bubble: string;
  position: "left" | "right";
  emotion?: string;
  audio?: string;
  startFrame?: number;
};

type Props = {
  scene: {
    text: string;
    audio: string;
    phase: "before" | "after" | "neutral";
    dialogues: DialogueItem[];
    highlight?: { text: string; sound: string };
    section?: string;
    background?: string;
    introAudio?: string;
    durationInFrames?: number;
  };
};

export const ComicDialogueSceneV2: React.FC<Props> = ({ scene }) => {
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

  const phaseLabel =
    scene.phase === "before"
      ? "Before"
      : scene.phase === "after"
        ? "After"
        : null;
  const phaseBadgeColor =
    scene.phase === "after" ? "#10B981" : C.accent;

  // Phase badge
  const badgeSpring = spring({
    frame: frame - s(0.2),
    fps,
    config: { damping: 12, stiffness: 130, mass: 0.7 },
  });

  // Dynamic dialogue timing
  const dialogueCount = scene.dialogues.length;
  const dialogueSpacing = Math.min(
    s(1.5),
    Math.max(s(0.8), (totalFrames - s(3)) / Math.max(dialogueCount, 1)),
  );
  const dialogueStarts = scene.dialogues.map(
    (d, i) => d.startFrame ?? s(0.8) + i * dialogueSpacing,
  );

  const btm = 165;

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
          opacity: 0.03,
          backgroundImage: `radial-gradient(circle, ${C.accent} 1px, transparent 1px)`,
          backgroundSize: "24px 24px",
        }}
      />

      {/* Phase badge */}
      {phaseLabel && (
        <div
          style={{
            position: "absolute",
            top: 36,
            right: 60,
            zIndex: 50,
            opacity: badgeSpring,
            transform: `translateY(${interpolate(badgeSpring, [0, 1], [12, 0])}px)`,
          }}
        >
          <div
            style={{
              padding: "6px 20px",
              borderRadius: 100,
              backgroundColor:
                scene.phase === "after"
                  ? "rgba(16,185,129,0.1)"
                  : C.accentSoft,
              border: `1px solid ${scene.phase === "after" ? "rgba(16,185,129,0.2)" : C.accentMid}`,
            }}
          >
            <span
              style={{
                fontSize: 14,
                fontWeight: 800,
                color: phaseBadgeColor,
                letterSpacing: 2,
              }}
            >
              {phaseLabel.toUpperCase()}
            </span>
          </div>
        </div>
      )}

      {/* Dialogue area */}
      <div
        style={{
          position: "absolute",
          top: 50,
          left: 120,
          right: 120,
          bottom: btm + 20,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: dialogueCount <= 2 ? 36 : 24,
        }}
      >
        {scene.dialogues.map((d, i) => {
          const dialogueStart = dialogueStarts[i];
          const isLeft = d.position === "left";
          const emotion = d.emotion ?? "neutral";
          const emotionColor = EMOTION_ACCENT[emotion] ?? "#94A3B8";

          const bubbleSpring = spring({
            frame: frame - dialogueStart,
            fps,
            config: { damping: 14, stiffness: 100, mass: 0.8 },
          });
          const bubbleOp = interpolate(
            frame,
            [dialogueStart, dialogueStart + s(0.3)],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          );
          const bubbleX = interpolate(
            bubbleSpring,
            [0, 1],
            [isLeft ? -40 : 40, 0],
          );

          // Speaker name animation (slightly after bubble)
          const nameOp = interpolate(
            frame,
            [dialogueStart + s(0.1), dialogueStart + s(0.35)],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          );

          // Speaker initial for avatar placeholder
          const initial = d.speaker.charAt(0);

          return (
            <div
              key={i}
              style={{
                display: "flex",
                flexDirection: isLeft ? "row" : "row-reverse",
                alignItems: "flex-start",
                gap: 18,
                opacity: bubbleOp,
                transform: `translateX(${bubbleX}px)`,
              }}
            >
              {/* Avatar circle */}
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  backgroundColor: C.white,
                  border: `2px solid ${emotionColor}33`,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  flexShrink: 0,
                  boxShadow: `0 2px 8px ${emotionColor}22`,
                }}
              >
                <span
                  style={{
                    fontSize: 24,
                    fontWeight: 800,
                    color: emotionColor,
                  }}
                >
                  {initial}
                </span>
              </div>

              {/* Name + Bubble */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  maxWidth: 800,
                }}
              >
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: C.textSub,
                    letterSpacing: 1,
                    opacity: nameOp,
                    textAlign: isLeft ? "left" : "right",
                  }}
                >
                  {d.speaker}
                </span>
                <div
                  style={{
                    backgroundColor: C.white,
                    padding: "18px 26px",
                    borderRadius: 18,
                    ...(isLeft
                      ? { borderTopLeftRadius: 4 }
                      : { borderTopRightRadius: 4 }),
                    border: `1px solid ${C.border}`,
                    boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
                  }}
                >
                  <span
                    style={{
                      fontSize: 28,
                      fontWeight: 500,
                      color: C.text,
                      lineHeight: 1.6,
                    }}
                  >
                    {d.bubble}
                  </span>
                </div>
                {/* Emotion indicator */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: isLeft ? "flex-start" : "flex-end",
                    paddingLeft: isLeft ? 8 : 0,
                    paddingRight: isLeft ? 0 : 8,
                  }}
                >
                  <div
                    style={{
                      width: 20,
                      height: 3,
                      borderRadius: 2,
                      backgroundColor: emotionColor,
                      opacity: 0.5,
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Decorative accent line at left */}
      <div
        style={{
          position: "absolute",
          left: 60,
          top: "15%",
          width: 3,
          height: `${interpolate(frame, [s(0.3), s(1.5)], [0, 70], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}%`,
          background: `linear-gradient(180deg, ${C.accent}, ${C.accent}44)`,
          borderRadius: 2,
        }}
      />

      <SubtitleBox text={scene.text} />
      {scene.introAudio && <Audio src={staticFile(scene.introAudio)} />}
      {scene.audio && <Audio src={staticFile(scene.audio)} />}
      {scene.dialogues.map((d, i) => {
        if (!d.audio) return null;
        const start = dialogueStarts[i];
        return (
          <Sequence key={`audio-${i}`} from={Math.round(start)}>
            <Audio src={staticFile(d.audio)} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
