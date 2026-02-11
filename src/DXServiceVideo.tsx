import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useVideoConfig } from "remotion";
import { TransitionWrapper } from "./components/TransitionWrapper";
import { Navigator } from "./components/Navigator";
import { WATERMARK } from "./constants";

// Scene components
import { DefaultScene } from "./components/scenes/DefaultScene";
import { TitleMotionScene } from "./components/scenes/TitleMotionScene";
import { ChapterListScene } from "./components/scenes/ChapterListScene";
import { LogoBurstScene } from "./components/scenes/LogoBurstScene";
import { ComicDialogueScene } from "./components/scenes/ComicDialogueScene";
import { MockupDisplayScene } from "./components/scenes/MockupDisplayScene";
import { CTAScene } from "./components/scenes/CTAScene";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SceneData = Record<string, any>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SCENE_COMPONENTS: Record<string, React.FC<{ scene: any }>> = {
  default: DefaultScene,
  "title-motion": TitleMotionScene,
  "chapter-list": ChapterListScene,
  "logo-burst": LogoBurstScene,
  "comic-dialogue": ComicDialogueScene,
  "mockup-display": MockupDisplayScene,
  cta: CTAScene,
};

type NavigatorConfig = {
  character: string;
  position?: "bottom-left" | "bottom-right";
  style?: string;
};

type Props = {
  scenes: SceneData[];
  navigator?: NavigatorConfig;
  bgm?: string;
  bgmVolume?: number;
  watermark?: string | false;
};

export const DXServiceVideo: React.FC<Props> = ({
  scenes,
  navigator: navConfig,
  bgm = "corporate-bright",
  bgmVolume = 0.12,
  watermark = "logo",
}) => {
  const { fps } = useVideoConfig();

  // Calculate scene timeline (each scene defaults to 30 seconds if no durationInFrames)
  const defaultDuration = 30 * fps;
  const sceneTimeline = scenes.map((scene, i) => {
    const duration = scene.durationInFrames ?? defaultDuration;
    const startFrame = scenes
      .slice(0, i)
      .reduce(
        (sum: number, s: SceneData) => sum + (s.durationInFrames ?? defaultDuration),
        0,
      );
    return { scene, startFrame, duration };
  });

  const totalFrames = sceneTimeline.reduce(
    (sum, entry) => sum + entry.duration,
    0,
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000000",
        fontFamily:
          "'Noto Sans JP', 'Hiragino Sans', system-ui, sans-serif",
      }}
    >
      {/* BGM */}
      {bgm && (
        <Audio
          src={staticFile(`bgm_${bgm}.mp3`)}
          volume={bgmVolume}
          loop
        />
      )}

      {/* Scenes */}
      {sceneTimeline.map((entry, i) => {
        const mode = entry.scene.mode ?? "default";
        const SceneComponent = SCENE_COMPONENTS[mode] ?? DefaultScene;

        return (
          <Sequence
            key={i}
            from={entry.startFrame}
            durationInFrames={entry.duration}
          >
            <TransitionWrapper transition={entry.scene.transition}>
              <SceneComponent scene={entry.scene} />
            </TransitionWrapper>
          </Sequence>
        );
      })}

      {/* Navigator (persistent across all scenes) */}
      {navConfig && (
        <Sequence from={0} durationInFrames={totalFrames}>
          <Navigator
            character={navConfig.character}
            position={navConfig.position}
          />
        </Sequence>
      )}

      {/* Watermark */}
      {watermark && (
        <Img
          src={staticFile(
            typeof watermark === "string" && watermark !== "logo"
              ? watermark
              : "watermark_logo.png",
          )}
          style={{
            position: "absolute",
            top: WATERMARK.TOP,
            right: WATERMARK.RIGHT,
            height: WATERMARK.HEIGHT,
            opacity: WATERMARK.OPACITY,
            objectFit: "contain",
            zIndex: 200,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
