import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
} from "remotion";

const slides = [
  {
    title: "研修イントロ",
    text: "この動画では、クラウドサービスの基礎を学びます。",
  },
  {
    title: "クラウドとは？",
    text: "インターネット経由で、サーバーやソフトを借りて使う仕組みのことです。",
  },
  {
    title: "メリット",
    text: "初期費用を抑えやすく、必要な分だけスケールさせやすいのが特徴です。",
  },
  {
    title: "まとめ",
    text: "自社の業務に合うクラウドを選び、コストと便利さのバランスを考えて活用しましょう。",
  },
];

export const TrainingVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slideDuration = 5 * fps; // 1スライド5秒
  const index = Math.min(slides.length - 1, Math.floor(frame / slideDuration));
  const frameInSlide = frame % slideDuration;

  const opacity = interpolate(
    frameInSlide,
    [0, fps, slideDuration - fps, slideDuration],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const slide = slides[index];

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#101018",
        color: "white",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        padding: 80,
        textAlign: "center",
      }}
    >
      <h1 style={{ fontSize: 72, marginBottom: 40 }}>{slide.title}</h1>
      <p style={{ fontSize: 40, lineHeight: 1.6, opacity }}>{slide.text}</p>
    </AbsoluteFill>
  );
};