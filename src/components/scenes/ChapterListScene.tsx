import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GradientBackground } from "../GradientBackground";
import { SectionLabel } from "../SectionLabel";
import { SubtitleBox } from "../SubtitleBox";
import { popIn, slideInFromLeft, fadeIn, bounceIn, float, phaseOpacity } from "../../utils/animation";

const ICON_MAP: Record<string, string> = {
  lightbulb: "\u{1F4A1}", chart: "\u{1F4CA}", robot: "\u{1F916}", gear: "\u2699\uFE0F",
  rocket: "\u{1F680}", book: "\u{1F4D6}", star: "\u2B50", target: "\u{1F3AF}",
  check: "\u2705", globe: "\u{1F310}", tool: "\u{1F527}", people: "\u{1F465}",
};

type ChapterItem = { number: number; title: string; icon: string; color?: string };
type Props = {
  scene: {
    text: string;
    audio: string;
    chapters: ChapterItem[];
    animation?: string;
    section?: string;
    background?: string;
    durationInFrames?: number;
  };
};

export const ChapterListScene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const totalFrames = scene.durationInFrames ?? durationInFrames;

  // Phase 1: Header bounce-in (0-90)
  const headerBounce = bounceIn(frame, fps, 0);
  const headerOpacity = fadeIn(frame, fps, 20);

  // Dynamic spacing: spread chapters across available time
  const chapterCount = scene.chapters.length;
  const cardSpacing = Math.max(100, Math.floor((totalFrames - 300) / Math.max(chapterCount, 1)));

  return (
    <AbsoluteFill>
      <GradientBackground background={scene.background} />
      <div
        style={{
          position: "absolute",
          top: 40,
          left: 0,
          right: 0,
          bottom: 180,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 16,
        }}
      >
        {/* Header */}
        <div
          style={{
            fontSize: 42,
            fontWeight: 800,
            color: "#1E293B",
            marginBottom: 12,
            transform: `scale(${headerBounce})`,
            opacity: headerOpacity,
            fontFamily: "'Noto Sans JP', 'Hiragino Sans', system-ui, sans-serif",
          }}
        >
          {"\u{1F4CB}"} カリキュラム
        </div>

        {/* Chapter cards with phased sub-element animation */}
        {scene.chapters.map((ch, i) => {
          const baseDelay = 90 + i * cardSpacing;
          const emoji = ICON_MAP[ch.icon] ?? ch.icon;
          const color = ch.color ?? "#2563EB";

          // Sub-phase 1: Number badge pops
          const numberPop = popIn(frame, fps, baseDelay);
          const numberOpacity = phaseOpacity(frame, baseDelay, 15);

          // Sub-phase 2: Icon bounces (+30f)
          const iconBounce = bounceIn(frame, fps, baseDelay + 30);
          const iconOpacity = phaseOpacity(frame, baseDelay + 30, 15);

          // Sub-phase 3: Title slides in (+60f)
          const titleSlide = slideInFromLeft(frame, fps, baseDelay + 60);
          const titleOpacity = phaseOpacity(frame, baseDelay + 60, 20);

          // Sub-phase 4: Arrow fades (+90f)
          const arrowOpacity = phaseOpacity(frame, baseDelay + 90, 15);

          // Continuous float after fully entered
          const cardFloat = frame > baseDelay + 120 ? float(frame, fps, 3, 3 + i * 0.5) : 0;

          // Overall card scale
          const cardOpacity = phaseOpacity(frame, baseDelay, 20);

          return (
            <div
              key={i}
              style={{
                width: 750,
                background: "#FFFFFF",
                borderRadius: 16,
                borderLeft: `6px solid ${color}`,
                boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
                padding: "16px 28px",
                display: "flex",
                alignItems: "center",
                gap: 20,
                opacity: cardOpacity,
                transform: `translateY(${cardFloat}px)`,
              }}
            >
              {/* Number badge */}
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: "50%",
                  background: `linear-gradient(135deg, ${color}, ${color}dd)`,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  color: "#FFFFFF",
                  fontSize: 24,
                  fontWeight: 800,
                  flexShrink: 0,
                  boxShadow: `0 3px 10px ${color}44`,
                  transform: `scale(${numberPop})`,
                  opacity: numberOpacity,
                }}
              >
                {ch.number}
              </div>

              {/* Icon */}
              <span
                style={{
                  fontSize: 34,
                  flexShrink: 0,
                  transform: `scale(${iconBounce})`,
                  opacity: iconOpacity,
                }}
              >
                {emoji}
              </span>

              {/* Title */}
              <span
                style={{
                  fontSize: 30,
                  fontWeight: 700,
                  color: "#1E293B",
                  fontFamily: "'Noto Sans JP', 'Hiragino Sans', system-ui, sans-serif",
                  transform: `translateX(${titleSlide}px)`,
                  opacity: titleOpacity,
                }}
              >
                {ch.title}
              </span>

              {/* Arrow */}
              <span
                style={{
                  marginLeft: "auto",
                  fontSize: 24,
                  color,
                  opacity: arrowOpacity * 0.6,
                }}
              >
                {"\u203A"}
              </span>
            </div>
          );
        })}
      </div>
      <SectionLabel label={scene.section} />
      <SubtitleBox text={scene.text} />
      {scene.audio && <Audio src={staticFile(scene.audio)} />}
    </AbsoluteFill>
  );
};
