import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { GradientBackground } from "../GradientBackground";
import { SectionLabel } from "../SectionLabel";
import { SubtitleBox } from "../SubtitleBox";
import { slideInFromBottom, bounceIn, glow, phaseOpacity, float, zoomSlow } from "../../utils/animation";

type Annotation = { point: [number, number]; label: string };
type Props = {
  scene: {
    text: string;
    audio: string;
    mockupImage: string;
    device?: string;
    annotations?: Annotation[];
    animation?: string;
    section?: string;
    background?: string;
    durationInFrames?: number;
  };
};

const DEVICE_SPECS = {
  laptop: { width: 1100, height: 700, bezel: "#2D3436", inset: { top: 30, left: 55, right: 55, bottom: 80 }, pedestal: 28 },
  tablet: { width: 750, height: 1000, bezel: "#1E293B", inset: { top: 50, left: 30, right: 30, bottom: 50 }, pedestal: 0 },
  phone: { width: 400, height: 820, bezel: "#1E293B", inset: { top: 60, left: 16, right: 16, bottom: 60 }, pedestal: 0 },
  browser: { width: 1100, height: 680, bezel: "#F1F5F9", inset: { top: 48, left: 4, right: 4, bottom: 4 }, pedestal: 0 },
} as const;

export const MockupDisplayScene: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const totalFrames = scene.durationInFrames ?? durationInFrames;
  const device = (scene.device ?? "laptop") as keyof typeof DEVICE_SPECS;
  const spec = DEVICE_SPECS[device];
  const screenW = spec.width - spec.inset.left - spec.inset.right;
  const screenH = spec.height - spec.inset.top - spec.inset.bottom;

  // Phase 1: Device entrance (0-180)
  const deviceBounce = bounceIn(frame, fps, 30);
  const deviceY = slideInFromBottom(frame, fps, 30);
  const deviceOpacity = phaseOpacity(frame, 0, 30);

  // Phase 2: Screenshot reveal (180-360)
  const screenshotScale = interpolate(frame, [180, 360], [0.85, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const screenshotOpacity = phaseOpacity(frame, 180, 40);

  // Phase 3: Annotations (360+, stagger 120f each)
  const annotationBaseDelay = 360;
  const annotationSpacing = 120;

  // Phase 4: Continuous float (after 500)
  const deviceFloat = frame > 500 ? float(frame, fps, 5, 6) : 0;

  // Screenshot Ken Burns (continuous after 360)
  const screenshotZoom = frame > 360 ? zoomSlow(frame - 360, totalFrames - 360, 1.0, 1.05) : 1.0;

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
          transform: `scale(${deviceBounce}) translateY(${deviceY + deviceFloat}px)`,
          opacity: deviceOpacity,
        }}
      >
        {/* Device frame */}
        <div
          style={{
            width: spec.width,
            height: spec.height,
            background: spec.bezel,
            borderRadius: device === "phone" ? 40 : 16,
            position: "relative",
            boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
          }}
        >
          {/* Browser title bar */}
          {device === "browser" && (
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 44,
                background: "#F1F5F9",
                borderTopLeftRadius: 16,
                borderTopRightRadius: 16,
                display: "flex",
                alignItems: "center",
                padding: "0 16px",
                gap: 8,
              }}
            >
              <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#FF5F57" }} />
              <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#FEBC2E" }} />
              <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#28C840" }} />
              <div
                style={{
                  flex: 1,
                  height: 28,
                  background: "#FFFFFF",
                  borderRadius: 6,
                  marginLeft: 12,
                  display: "flex",
                  alignItems: "center",
                  padding: "0 12px",
                }}
              >
                <span style={{ fontSize: 14, color: "#94A3B8" }}>https://learn.dx-seminar.jp</span>
              </div>
            </div>
          )}

          {/* Screen area */}
          <div
            style={{
              position: "absolute",
              top: spec.inset.top,
              left: spec.inset.left,
              width: screenW,
              height: screenH,
              overflow: "hidden",
              borderRadius: device === "phone" ? 8 : 4,
            }}
          >
            {/* Screenshot with Ken Burns + reveal */}
            <Img
              src={staticFile(scene.mockupImage)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${screenshotScale * screenshotZoom})`,
                opacity: screenshotOpacity,
              }}
            />

            {/* Annotations */}
            {scene.annotations?.map((ann, i) => {
              const delay = annotationBaseDelay + i * annotationSpacing;
              const annBounce = bounceIn(frame, fps, delay);
              const annOpacity = phaseOpacity(frame, delay, 15);
              const labelBounce = bounceIn(frame, fps, delay + 30);
              const labelOpacity = phaseOpacity(frame, delay + 30, 15);
              const annGlow = glow(frame, fps, 2, 6, 16);

              return (
                <React.Fragment key={i}>
                  {/* Dot marker */}
                  <div
                    style={{
                      position: "absolute",
                      left: ann.point[0] * screenW - 10,
                      top: ann.point[1] * screenH - 10,
                      width: 20,
                      height: 20,
                      borderRadius: "50%",
                      background: "#2563EB",
                      border: "3px solid #FFFFFF",
                      boxShadow: `0 0 ${annGlow}px rgba(37,99,235,0.5)`,
                      transform: `scale(${annBounce})`,
                      opacity: annOpacity,
                      zIndex: 10,
                    }}
                  />
                  {/* Label */}
                  <div
                    style={{
                      position: "absolute",
                      left: ann.point[0] * screenW + 16,
                      top: ann.point[1] * screenH - 16,
                      background: "linear-gradient(135deg, #2563EB, #1D4ED8)",
                      padding: "6px 16px",
                      borderRadius: 10,
                      transform: `scale(${labelBounce})`,
                      opacity: labelOpacity,
                      zIndex: 10,
                      whiteSpace: "nowrap",
                      boxShadow: "0 4px 12px rgba(37,99,235,0.3)",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 18,
                        fontWeight: 700,
                        color: "#FFFFFF",
                        fontFamily: "'Noto Sans JP', 'Hiragino Sans', system-ui, sans-serif",
                      }}
                    >
                      {ann.label}
                    </span>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Pedestal */}
        {spec.pedestal > 0 && (
          <div
            style={{
              width: spec.width * 0.6,
              height: spec.pedestal,
              background: spec.bezel,
              borderBottomLeftRadius: 8,
              borderBottomRightRadius: 8,
            }}
          />
        )}
      </div>

      <SectionLabel label={scene.section} />
      <SubtitleBox text={scene.text} />
      {scene.audio && <Audio src={staticFile(scene.audio)} />}
    </AbsoluteFill>
  );
};
