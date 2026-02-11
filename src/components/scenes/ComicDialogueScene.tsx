import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GradientBackground } from "../GradientBackground";
import { SectionLabel } from "../SectionLabel";
import { SubtitleBox } from "../SubtitleBox";
import { HIGHLIGHT } from "../../constants";
import { scaleIn, bounceIn, slideAndFade, glow, phaseOpacity, float, slideInFromLeft, slideInFromRight } from "../../utils/animation";

const EMOTION_BG: Record<string, string> = { neutral: "#FFFFFF", excited: "#FFF9E6", worried: "#FFF0F0", impressed: "#F0F9FF", angry: "#FFF0F0", thinking: "#F8F4FF" };
const EMOTION_BORDER: Record<string, string> = { neutral: "#E2E8F0", excited: "#F59E0B", worried: "#EF4444", impressed: "#3B82F6", angry: "#DC2626", thinking: "#8B5CF6" };

type DialogueItem = { speaker: string; avatar: string; bubble: string; position: "left" | "right"; emotion?: string; audio?: string; startFrame?: number };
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
    introFrames?: number;
    durationInFrames?: number;
  };
};

export const ComicDialogueScene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const totalFrames = scene.durationInFrames ?? durationInFrames;
  const bg = scene.background ?? (scene.phase === "before" ? "light-gray" : scene.phase === "after" ? "gradient-green-light" : undefined);
  const phaseLabel = scene.phase === "before" ? "Before" : scene.phase === "after" ? "After" : null;
  const phaseBadgeColor = scene.phase === "after" ? "#10B981" : "#94A3B8";

  // Phase 1: Badge entrance (0-60)
  const badgeAnim = slideAndFade(frame, fps, 10, "right");

  // Dynamic dialogue spacing for 30-second scenes
  const dialogueCount = scene.dialogues.length;
  const reservedEnd = 240; // frames for highlight + idle
  const introDelay = 90; // frames before first dialogue
  const availableFrames = totalFrames - reservedEnd - introDelay;
  const dialogueSpacing = Math.max(120, Math.floor(availableFrames / Math.max(dialogueCount, 1)));

  // Compute start frames for each dialogue
  const dialogueStarts = scene.dialogues.map((d, i) =>
    d.startFrame ?? (introDelay + i * dialogueSpacing),
  );

  // Phase: All dialogues visible → container float
  const lastDialogueEnd = dialogueStarts.length > 0 ? dialogueStarts[dialogueStarts.length - 1] + 90 : 0;
  const allIn = frame > lastDialogueEnd;
  const containerFloat = allIn ? float(frame, fps, 3, 5) : 0;

  // Highlight timing
  const highlightDelay = Math.max(lastDialogueEnd + 60, totalFrames - reservedEnd);
  const highlightScale = scaleIn(frame, fps, highlightDelay);
  const highlightGlow = glow(frame, fps, 1.5, 0, 20);

  return (
    <AbsoluteFill>
      <GradientBackground background={bg} />

      {/* Phase badge */}
      {phaseLabel && (
        <div
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            padding: "10px 28px",
            background: `linear-gradient(135deg, ${phaseBadgeColor}, ${phaseBadgeColor}cc)`,
            borderRadius: 14,
            zIndex: 50,
            opacity: badgeAnim.opacity,
            transform: `translateX(${-badgeAnim.translateX}px)`,
            boxShadow: `0 4px 16px ${phaseBadgeColor}44`,
          }}
        >
          <span style={{ color: "#FFFFFF", fontSize: 30, fontWeight: 700, fontFamily: "system-ui, sans-serif" }}>{phaseLabel}</span>
        </div>
      )}

      {/* Dialogue area with float */}
      <div
        style={{
          position: "absolute",
          top: 60,
          left: 280,
          right: 60,
          bottom: 180,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 28,
          transform: `translateY(${containerFloat}px)`,
        }}
      >
        {scene.dialogues.map((d, i) => {
          const dialogueStart = dialogueStarts[i];
          const localFrame = frame - dialogueStart;
          const isLeft = d.position === "left";
          const emotion = d.emotion ?? "neutral";
          const bubbleBg = EMOTION_BG[emotion] ?? "#FFFFFF";
          const bubbleBorder = EMOTION_BORDER[emotion] ?? "#E2E8F0";

          // Multi-phase entrance per dialogue
          // Sub-phase A: Avatar slides in (dialogueStart)
          const avatarSlide = isLeft
            ? slideInFromLeft(frame, fps, dialogueStart)
            : slideInFromRight(frame, fps, dialogueStart);
          const avatarOpacity = phaseOpacity(frame, dialogueStart, 15);

          // Sub-phase B: Speaker name fades in (+30f)
          const nameOpacity = phaseOpacity(frame, dialogueStart + 30, 15);

          // Sub-phase C: Bubble bounces in (+60f)
          const bubbleScale = bounceIn(frame, fps, dialogueStart + 60);
          const bubbleOpacity = phaseOpacity(frame, dialogueStart + 60, 20);

          // Active state: highlight the most recent dialogue
          const isLastDialogue = i === dialogueCount - 1;
          const nextStart = i < dialogueCount - 1 ? dialogueStarts[i + 1] + 60 : totalFrames;
          const isActive = localFrame >= 60 && (isLastDialogue || frame < nextStart);
          const activeBorder = isActive ? `3px solid ${bubbleBorder}` : `2px solid ${bubbleBorder}22`;
          const activeGlow = isActive ? `0 4px 20px ${bubbleBorder}33` : "0 4px 16px rgba(0,0,0,0.08)";

          return (
            <div
              key={i}
              style={{
                display: "flex",
                flexDirection: isLeft ? "row" : "row-reverse",
                alignItems: "flex-start",
                gap: 16,
                transformOrigin: isLeft ? "left center" : "right center",
              }}
            >
              {/* Avatar */}
              <div
                style={{
                  width: 106,
                  height: 106,
                  borderRadius: "50%",
                  border: `4px solid ${bubbleBorder}`,
                  boxShadow: `0 4px 12px ${bubbleBorder}44`,
                  overflow: "hidden",
                  flexShrink: 0,
                  transform: `translateX(${avatarSlide}px)`,
                  opacity: avatarOpacity,
                }}
              >
                <Img src={staticFile(d.avatar)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>

              {/* Speaker name + Bubble */}
              <div style={{ display: "flex", flexDirection: "column", gap: 4, maxWidth: 700 }}>
                <span
                  style={{
                    fontSize: 22,
                    color: "#64748B",
                    fontWeight: 600,
                    fontFamily: "'Noto Sans JP', 'Hiragino Sans', system-ui, sans-serif",
                    opacity: nameOpacity,
                  }}
                >
                  {d.speaker}
                </span>
                <div
                  style={{
                    background: bubbleBg,
                    padding: "18px 26px",
                    borderRadius: 24,
                    ...(isLeft ? { borderTopLeftRadius: 4 } : { borderTopRightRadius: 4 }),
                    boxShadow: activeGlow,
                    border: activeBorder,
                    transform: `scale(${bubbleScale})`,
                    opacity: bubbleOpacity,
                    transformOrigin: isLeft ? "left top" : "right top",
                  }}
                >
                  <span
                    style={{
                      fontSize: 32,
                      color: "#1E293B",
                      lineHeight: 1.5,
                      fontFamily: "'Noto Sans JP', 'Hiragino Sans', system-ui, sans-serif",
                    }}
                  >
                    {d.bubble}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Highlight badge */}
      {scene.highlight && (
        <div
          style={{
            position: "absolute",
            bottom: HIGHLIGHT.BOTTOM,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${highlightScale})`,
          }}
        >
          <div
            style={{
              background: HIGHLIGHT.BG_COLOR,
              padding: "14px 44px",
              borderRadius: 16,
              boxShadow: `0 0 ${highlightGlow}px rgba(255,210,0,0.5)`,
            }}
          >
            <span
              style={{
                fontSize: HIGHLIGHT.FONT_SIZE,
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

      <SectionLabel label={scene.section} />
      <SubtitleBox text={scene.text} />

      {/* Audio */}
      {scene.introAudio && <Audio src={staticFile(scene.introAudio)} />}
      {scene.audio && <Audio src={staticFile(scene.audio)} />}
      {scene.dialogues.map((d, i) => {
        if (!d.audio) return null;
        const start = dialogueStarts[i];
        return (
          <Sequence key={`audio-${i}`} from={start}>
            <Audio src={staticFile(d.audio)} />
          </Sequence>
        );
      })}
      {scene.highlight?.sound && <Audio src={staticFile(`se_${scene.highlight.sound}.mp3`)} />}
    </AbsoluteFill>
  );
};
