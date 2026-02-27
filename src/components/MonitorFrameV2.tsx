import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Manrope";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "500", "800"],
});

/**
 * Monitor frame wrapper — renders children inside a realistic monitor
 * placed on a soft office-like background.
 *
 * - Content is rendered at 1920×1080 and scaled to fit monitor screen
 * - Subtitle area (bottom 165px) is clipped by monitor frame
 * - No subtitle rendered (user requested removal)
 */
type Props = {
  children: React.ReactNode;
};

/* ---- layout constants ---- */
const SCALE = 0.92; // content→monitor scale (larger = bigger monitor)
const SCREEN_W = Math.round(1920 * SCALE); // 1766
const SCREEN_H = Math.round(1080 * SCALE); // 994 (full content, no clipping)
const BEZEL = { top: 10, right: 12, bottom: 20, left: 12 };
const OUTER_W = SCREEN_W + BEZEL.left + BEZEL.right;
const OUTER_H = SCREEN_H + BEZEL.top + BEZEL.bottom;

export const MonitorFrameV2: React.FC<Props> = ({ children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Subtle floating of the monitor (very gentle)
  const breathe = Math.sin((2 * Math.PI * frame) / (fps * 8)) * 2;

  // Monitor appears with a spring
  const monitorIn = interpolate(frame, [0, fps * 0.5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const monitorScale = interpolate(monitorIn, [0, 1], [0.96, 1]);

  return (
    <AbsoluteFill style={{ fontFamily }}>
      {/* ─── Office background ─── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(160deg, #e8e6e1 0%, #d9d5ce 30%, #ccc8c0 60%, #d3cfc7 100%)",
        }}
      />

      {/* Subtle warm light from top-left */}
      <div
        style={{
          position: "absolute",
          left: -200,
          top: -200,
          width: 900,
          height: 900,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,248,230,0.4) 0%, transparent 70%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -100,
          bottom: -100,
          width: 600,
          height: 600,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(200,195,185,0.3) 0%, transparent 70%)",
        }}
      />

      {/* Floor shadow under monitor */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "54%",
          width: OUTER_W * 0.85,
          height: 60,
          marginLeft: -OUTER_W * 0.425,
          marginTop: OUTER_H / 2 + 20,
          borderRadius: "50%",
          background:
            "radial-gradient(ellipse, rgba(0,0,0,0.12) 0%, transparent 70%)",
          filter: "blur(8px)",
        }}
      />

      {/* ─── Monitor ─── */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "48%",
          transform: `translate(-50%, -50%) scale(${monitorScale}) translateY(${breathe}px)`,
          width: OUTER_W,
          height: OUTER_H,
          /* Monitor bezel */
          backgroundColor: "#1a1a1e",
          borderRadius: 14,
          boxShadow:
            "0 20px 60px rgba(0,0,0,0.25), 0 4px 12px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.05)",
          padding: `${BEZEL.top}px ${BEZEL.right}px ${BEZEL.bottom}px ${BEZEL.left}px`,
        }}
      >
        {/* Screen glass reflection */}
        <div
          style={{
            position: "absolute",
            top: BEZEL.top,
            left: BEZEL.left,
            width: SCREEN_W,
            height: SCREEN_H * 0.3,
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.03) 0%, transparent 100%)",
            borderRadius: "4px 4px 0 0",
            zIndex: 10,
            pointerEvents: "none",
          }}
        />

        {/* Monitor screen area */}
        <div
          style={{
            width: SCREEN_W,
            height: SCREEN_H,
            overflow: "hidden",
            borderRadius: 4,
            position: "relative",
            backgroundColor: "#f5f6fa",
          }}
        >
          {/* Scaled scene content */}
          <div
            style={{
              width: 1920,
              height: 1080,
              transform: `scale(${SCALE})`,
              transformOrigin: "top left",
            }}
          >
            {children}
          </div>
        </div>

        {/* Monitor brand/stand indicator */}
        <div
          style={{
            position: "absolute",
            bottom: 8,
            left: "50%",
            transform: "translateX(-50%)",
            width: 50,
            height: 4,
            borderRadius: 2,
            backgroundColor: "rgba(255,255,255,0.08)",
          }}
        />
      </div>

      {/* Monitor stand */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "48%",
          marginTop: OUTER_H / 2 - 10,
          transform: "translateX(-50%)",
          width: 100,
          height: 50,
          background: "linear-gradient(180deg, #1a1a1e 0%, #2a2a30 100%)",
          borderRadius: "0 0 6px 6px",
          zIndex: -1,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "48%",
          marginTop: OUTER_H / 2 + 36,
          transform: "translateX(-50%)",
          width: 200,
          height: 10,
          background: "linear-gradient(180deg, #2a2a30 0%, #222226 100%)",
          borderRadius: "0 0 12px 12px",
          zIndex: -1,
        }}
      />

    </AbsoluteFill>
  );
};
