import { Composition } from "remotion";
import { TrainingVideo } from "./TrainingVideo";
import { DXServiceVideo } from "./DXServiceVideo";

const dxDefaultProps = {
  scenes: [
    {
      mode: "title-motion",
      text: "DX時代に必要な人材を、社内から育てる。",
      audio: "parts/001_narrator.mp3",
      titleText: "DX人材育成プログラム",
      subtitle: "現場で即戦力になるDXスキルを3ヶ月で習得",
      background: "gradient-blue-green",
      durationInFrames: 900,
    },
    {
      mode: "default",
      text: "いま多くの企業が、DX推進の壁に直面しています。",
      audio: "parts/002_narrator.mp3",
      section: "課題",
      background: "white-clean",
      transition: "fade" as const,
      durationInFrames: 900,
    },
  ],
  navigator: {
    character: "dx-navigator",
    position: "bottom-left" as const,
  },
  bgm: "corporate-bright",
  bgmVolume: 0.12,
  watermark: "logo" as string | false,
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TrainingVideo"
        component={TrainingVideo}
        durationInFrames={30 * 5 * 4} // 30fps×5秒×4スライド
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="DXServiceVideo"
        component={DXServiceVideo}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={dxDefaultProps}
        calculateMetadata={({ props }) => {
          const total = props.scenes.reduce(
            (sum: number, s: { durationInFrames?: number }) =>
              sum + (s.durationInFrames ?? 900),
            0,
          );
          return { durationInFrames: total || 900 };
        }}
      />
    </>
  );
};