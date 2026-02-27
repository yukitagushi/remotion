import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Manrope";
import { MonitorFrameV2 } from "./components/MonitorFrameV2";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "500", "700", "800"],
});

/* =====================================================================
   ELECTRIC STUDIO — Full-Screen HTML Presentation (Remotion)
   Recreates the output/presentation.html design with frame-based animations.
   10 slides, 1920×1080, 30fps.
   ===================================================================== */

// ─── DESIGN TOKENS ─────────────────────────────────────────
const C = {
  bgDark: "#0a0a0a",
  bgLight: "#f5f6fa",
  bgWhite: "#ffffff",
  accent: "#4361ee",
  accentSoft: "rgba(67,97,238,0.08)",
  accentMid: "rgba(67,97,238,0.15)",
  accentGlow: "rgba(67,97,238,0.25)",
  textDark: "#0a0a0a",
  textLight: "#ffffff",
  textSub: "#5a5a6e",
  textMuted: "#9999aa",
  textSlate: "#94a3b8",
  border: "#dddde8",
  amber: "#F59E0B",
  green: "#10B981",
  purple: "#8B5CF6",
};

// ─── ANIMATION UTILITIES ───────────────────────────────────
const FADE = 15; // crossfade frames (0.5s)

function env(frame: number, dur: number): number {
  const fi = interpolate(frame, [0, FADE], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fo = interpolate(frame, [dur - FADE, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return fi * fo;
}

function rv(frame: number, fps: number, d: number): React.CSSProperties {
  const s = spring({ frame: frame - d * fps, fps, config: { damping: 14, stiffness: 80, mass: 1 } });
  return { opacity: s, transform: `translateY(${interpolate(s, [0, 1], [30, 0])}px)` };
}

function rvScale(frame: number, fps: number, d: number): React.CSSProperties {
  const s = spring({ frame: frame - d * fps, fps, config: { damping: 12, stiffness: 100, mass: 0.8 } });
  return { opacity: s, transform: `scale(${interpolate(s, [0, 1], [0.85, 1])})` };
}

function lineP(frame: number, fps: number, s0: number, s1: number): number {
  return interpolate(frame, [s0 * fps, s1 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
}

function countUp(frame: number, fps: number, target: number, d: number, dur = 1.5): number {
  const p = interpolate(frame, [d * fps, (d + dur) * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return Math.round(target * (1 - Math.pow(1 - p, 3)));
}

// ─── SHARED UI ─────────────────────────────────────────────
const Badge: React.FC<{ text: string; variant?: "blue" | "glow"; style?: React.CSSProperties }> = ({ text, variant = "blue", style }) => (
  <div style={{
    display: "inline-flex", padding: "8px 24px", borderRadius: 100,
    background: variant === "glow" ? "rgba(67,97,238,0.2)" : C.accentSoft,
    border: `1px solid ${variant === "glow" ? "rgba(67,97,238,0.3)" : C.accentMid}`,
    fontSize: 16, fontWeight: 500, letterSpacing: 2, textTransform: "uppercase" as const,
    color: variant === "glow" ? "#818cf8" : C.accent, ...style,
  }}>{text}</div>
);

const AL: React.FC<{ p: number; style?: React.CSSProperties }> = ({ p, style }) => (
  <div style={{ display: "flex", gap: 8, ...style }}>
    <div style={{ width: 50 * p, height: 4, background: C.accent, borderRadius: 2 }} />
    <div style={{ width: 12 * p, height: 4, background: C.accent, borderRadius: 2, opacity: 0.4 }} />
  </div>
);

const DotGrid: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, opacity: 0.04, backgroundImage: `radial-gradient(circle, ${C.accent} 1px, transparent 1px)`, backgroundSize: "24px 24px", pointerEvents: "none" as const }} />
);

const BulletList: React.FC<{ items: string[]; frame: number; fps: number; baseDelay: number; light?: boolean; itemInterval?: number }> = ({ items, frame, fps, baseDelay, light, itemInterval = 1.5 }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
    {items.map((item, i) => (
      <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 16, ...rv(frame, fps, baseDelay + i * itemInterval) }}>
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: light ? "rgba(255,255,255,0.5)" : C.accent, marginTop: 12, flexShrink: 0 }} />
        <span style={{ fontSize: 28, color: light ? "rgba(255,255,255,0.8)" : C.textSub, lineHeight: 1.6 }}>{item}</span>
      </div>
    ))}
  </div>
);

// ═══════════════════════════════════════════════════════════════
// SLIDE 1: COVER — Clean split (light + dark banner), reference style
// ═══════════════════════════════════════════════════════════════
const CoverSlide: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const lp = lineP(frame, fps, 1.0, 2.5);

  // "01" watermark fade
  const wmOp = interpolate(frame, [0, fps * 1.5], [0, 0.06], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Vertical divider grow
  const divH = interpolate(frame, [0, fps * 2], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Dot grid on right edge
  const dotOp = interpolate(frame, [fps * 1, fps * 2.5], [0, 0.06], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: env(frame, dur), fontFamily }}>
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%" }}>
        {/* Main area */}
        <div style={{ flex: 1, display: "flex", position: "relative", background: C.bgLight }}>
          {/* Left half — "01" watermark */}
          <div style={{ flex: "0 0 42%", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -60, right: -40, fontSize: 480, fontWeight: 800, color: C.textDark, opacity: wmOp, lineHeight: 1, letterSpacing: -20 }}>01</div>
            {/* AI TRAINING label at bottom left */}
            <div style={{ position: "absolute", bottom: 48, left: 48, ...rv(frame, fps, 0.5) }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.textMuted, letterSpacing: 4, textTransform: "uppercase" as const }}>AI TRAINING</div>
              <div style={{ width: 40, height: 3, background: C.accent, marginTop: 8, borderRadius: 2 }} />
            </div>
          </div>
          {/* Vertical divider */}
          <div style={{ width: 2, background: C.accent, opacity: 0.3, height: `${divH}%`, alignSelf: "center" }} />
          {/* Right half — main content */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 72px", position: "relative" }}>
            {/* Dot grid decoration on far right */}
            <div style={{ position: "absolute", right: 0, top: 0, width: 60, height: "100%", opacity: dotOp, backgroundImage: `radial-gradient(circle, ${C.accent} 1.2px, transparent 1.2px)`, backgroundSize: "16px 16px", pointerEvents: "none" as const }} />
            <div style={rv(frame, fps, 1.0)}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: C.accent }} />
                <span style={{ fontSize: 16, fontWeight: 700, color: C.accent, letterSpacing: 3, textTransform: "uppercase" as const }}>PROGRAM</span>
              </div>
            </div>
            <div style={{ ...rv(frame, fps, 2.0), fontSize: 88, fontWeight: 800, color: C.textDark, lineHeight: 1.15, letterSpacing: -3, marginTop: 24 }}>AI研修プログラム</div>
            <div style={{ ...rv(frame, fps, 3.0), fontSize: 32, color: C.textSub, marginTop: 20, fontWeight: 400 }}>現場で使えるAIスキルを身につける</div>
            <div style={rv(frame, fps, 3.5)}><AL p={lp} style={{ marginTop: 20 }} /></div>
          </div>
        </div>
        {/* Bottom dark banner */}
        <div style={{ flex: "0 0 140px", background: "#1e293b", display: "flex", alignItems: "center", justifyContent: "center", ...rv(frame, fps, 4.5) }}>
          <span style={{ fontSize: 44, fontWeight: 800, color: "#fff", letterSpacing: 2 }}>AIが変える、これからの働き方。</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════
// SLIDE 2: PROBLEM — Light, 2-column
// ═══════════════════════════════════════════════════════════════
const ProblemSlide: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const lp = lineP(frame, fps, 0.5, 1.0);
  const pct14 = countUp(frame, fps, 14, 0.8, 1.2);
  const pct30 = countUp(frame, fps, 30, 1.2, 1.2);
  return (
    <AbsoluteFill style={{ opacity: env(frame, dur), fontFamily, background: C.bgLight }}>
      <DotGrid />
      <div style={{ display: "flex", gap: 32, padding: "48px 48px", height: "100%" }}>
        {/* Left content — spread top to bottom */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div style={rv(frame, fps, 0.5)}><Badge text="PROBLEM" /></div>
            <div style={{ ...rv(frame, fps, 1.2), fontSize: 76, fontWeight: 800, color: C.textDark, lineHeight: 1.15, letterSpacing: -2, marginTop: 16 }}>AI未導入の企業は<br />競合に差をつけられている</div>
            <div style={rv(frame, fps, 2.0)}><AL p={lp} style={{ marginTop: 16 }} /></div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {["日本企業のAI活用率はわずか14%（米国の3分の1以下）", "「使い方がわからない」が導入障壁No.1", "AI未導入企業の生産性は導入企業より平均30%低い", "2025年までにAI非対応企業の40%が競争力を喪失", "社員の7割が「AIを業務で使いたい」と回答"].map((item, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 16, ...rv(frame, fps, 3.0 + i * 1.2) }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: C.accent, marginTop: 14, flexShrink: 0 }} />
                <span style={{ fontSize: 32, color: C.textSub, lineHeight: 1.55 }}>{item}</span>
              </div>
            ))}
          </div>
          <div style={{ ...rv(frame, fps, 9.5), display: "flex", gap: 24 }}>
            <div style={{ padding: "14px 32px", background: "rgba(67,97,238,0.08)", borderRadius: 14, border: `1px solid ${C.accentMid}` }}>
              <span style={{ fontSize: 42, fontWeight: 800, color: C.accent }}>{pct14}%</span>
              <span style={{ fontSize: 20, color: C.textSub, marginLeft: 12 }}>日本のAI活用率</span>
            </div>
            <div style={{ padding: "14px 32px", background: "rgba(239,68,68,0.06)", borderRadius: 14, border: "1px solid rgba(239,68,68,0.15)" }}>
              <span style={{ fontSize: 42, fontWeight: 800, color: "#EF4444" }}>-{pct30}%</span>
              <span style={{ fontSize: 20, color: C.textSub, marginLeft: 12 }}>生産性の差</span>
            </div>
          </div>
        </div>
        {/* Right — AI adoption comparison chart (large) */}
        <div style={{ flex: "0 0 640px", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 20, ...rv(frame, fps, 2.5) }}>
          <div style={{ fontSize: 36, fontWeight: 800, color: C.textDark, textAlign: "center" }}>AI活用率の国際比較</div>
          <svg width="580" height="600" viewBox="0 0 580 600">
            {/* Y-axis labels & grid */}
            {[0, 20, 40, 60, 80].map((v, i) => (
              <React.Fragment key={i}>
                <text x="55" y={520 - (v / 80) * 440} fill={C.textMuted} fontSize="24" textAnchor="end" dominantBaseline="middle" fontFamily={fontFamily}>{v}%</text>
                <line x1="70" y1={520 - (v / 80) * 440} x2="540" y2={520 - (v / 80) * 440} stroke="rgba(0,0,0,0.07)" strokeWidth="1" />
              </React.Fragment>
            ))}
            {/* Japan bar — 14% */}
            {(() => { const barH = interpolate(frame, [3.0 * fps, 4.5 * fps], [0, (14 / 80) * 440], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); return (
              <React.Fragment>
                <rect x="120" y={520 - barH} width="140" height={barH} rx="12" fill="url(#problemBarJP)" />
                {barH > 10 && <text x="190" y={520 - barH - 18} fill={C.accent} fontSize="42" fontWeight="800" textAnchor="middle" fontFamily={fontFamily}>{countUp(frame, fps, 14, 3.0, 1.5)}%</text>}
                <text x="190" y="560" fill={C.textSub} fontSize="30" fontWeight="700" textAnchor="middle" fontFamily={fontFamily}>日本</text>
              </React.Fragment>
            ); })()}
            {/* US bar — 42% */}
            {(() => { const barH = interpolate(frame, [4.0 * fps, 5.5 * fps], [0, (42 / 80) * 440], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); return (
              <React.Fragment>
                <rect x="320" y={520 - barH} width="140" height={barH} rx="12" fill="url(#problemBarUS)" />
                {barH > 10 && <text x="390" y={520 - barH - 18} fill="#10B981" fontSize="42" fontWeight="800" textAnchor="middle" fontFamily={fontFamily}>{countUp(frame, fps, 42, 4.0, 1.5)}%</text>}
                <text x="390" y="560" fill={C.textSub} fontSize="30" fontWeight="700" textAnchor="middle" fontFamily={fontFamily}>米国</text>
              </React.Fragment>
            ); })()}
            {/* Gap arrow & label */}
            {frame > 5.5 * fps && (() => { const arrOp = interpolate(frame, [5.5 * fps, 6.0 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); return (
              <React.Fragment>
                <line x1="265" y1={520 - (14 / 80) * 440 - 10} x2="315" y2={520 - (42 / 80) * 440 + 10} stroke="#EF4444" strokeWidth="3" strokeDasharray="8,5" opacity={arrOp} />
                <rect x="238" y={520 - (28 / 80) * 440 - 22} width="130" height="44" rx="22" fill="#EF4444" opacity={arrOp} />
                <text x="303" y={520 - (28 / 80) * 440 + 7} fill="#fff" fontSize="24" fontWeight="800" textAnchor="middle" fontFamily={fontFamily} opacity={arrOp}>3倍の差</text>
              </React.Fragment>
            ); })()}
            <defs>
              <linearGradient id="problemBarJP" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={C.accent} />
                <stop offset="100%" stopColor="rgba(67,97,238,0.6)" />
              </linearGradient>
              <linearGradient id="problemBarUS" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="100%" stopColor="rgba(16,185,129,0.6)" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════
// SLIDE 3: SOLUTION — Feature cards
// ═══════════════════════════════════════════════════════════════
const CARD_THEMES = [
  { headerBg: "linear-gradient(135deg, #FEF3C7, #FDE68A)", iconBg: "#F59E0B", titleColor: "#92400E" },
  { headerBg: "linear-gradient(135deg, #DBEAFE, #BFDBFE)", iconBg: "#3B82F6", titleColor: "#1E3A8A" },
  { headerBg: "linear-gradient(135deg, #D1FAE5, #A7F3D0)", iconBg: "#10B981", titleColor: "#064E3B" },
];

const FEATURES = [
  { icon: "01", title: "実践重視", desc: "座学ゼロ。実際のAIツールを操作しながら業務で即使えるスキルを体得。毎回のセッションで実務課題に取り組み、翌日から現場で活かせる実践力を確実に身につけます。", bullets: ["毎回のセッションで実際の業務課題を解決", "受講翌日から現場で即実践できるスキル"], image: "images/html-pres/card-practice.png" },
  { icon: "02", title: "20種+ツール", desc: "ChatGPT・Gemini・Canva等、業務に直結する主要AIツールを厳選して網羅。各ツールの特性と強みを理解し、目的に応じた最適な使い分けをマスター。", bullets: ["目的別に最適なツール選定ができるように", "全ツールの連携ワークフローを構築"], image: "images/html-pres/card-tools.png" },
  { icon: "03", title: "段階的6章構成", desc: "基礎知識から実践応用まで無理なくステップアップ。各章ごとに理解度チェックと実践課題があり、確実にレベルアップできるカリキュラム設計。", bullets: ["理解度チェックで着実にレベルアップ", "動画81本・120日間いつでも見放題"], image: "images/html-pres/card-steps.png" },
];

const SolutionSlide: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  return (
    <AbsoluteFill style={{ opacity: env(frame, dur), fontFamily, background: C.bgLight }}>
      <DotGrid />
      <div style={{ display: "flex", flexDirection: "column", padding: "48px 36px", height: "100%", gap: 28 }}>
        <div>
          <div style={rv(frame, fps, 0.5)}><Badge text="SOLUTION" /></div>
          <div style={{ ...rv(frame, fps, 1.5), fontSize: 68, fontWeight: 800, color: C.textDark, lineHeight: 1.15, letterSpacing: -2, marginTop: 12 }}>3つの特長が「使えるAI力」を確実にする</div>
        </div>
        <div style={{ display: "flex", gap: 20, width: "100%", flex: 1, minHeight: 0 }}>
          {FEATURES.map((f, i) => {
            const t = CARD_THEMES[i];
            return (
              <div key={i} style={{ flex: 1, ...rvScale(frame, fps, 3.0 + i * 2.0), background: C.bgWhite, borderRadius: 20, border: `1px solid ${C.border}`, overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 4px 24px rgba(0,0,0,0.06)" }}>
                <div style={{ padding: "28px 28px 20px", display: "flex", alignItems: "center", gap: 16, background: t.headerBg }}>
                  <div style={{ width: 60, height: 60, borderRadius: "50%", background: t.iconBg, display: "flex", justifyContent: "center", alignItems: "center", fontSize: 22, fontWeight: 800, color: "#fff", boxShadow: "0 2px 8px rgba(0,0,0,0.12)", flexShrink: 0 }}>{f.icon}</div>
                  <div style={{ fontSize: 34, fontWeight: 800, color: t.titleColor }}>{f.title}</div>
                </div>
                <div style={{ padding: "16px 28px 8px", fontSize: 24, color: C.textSub, lineHeight: 1.6 }}>{f.desc}</div>
                <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", padding: "8px 28px" }}>
                  <Img src={staticFile(f.image)} style={{ width: "85%", maxHeight: 200, objectFit: "contain", borderRadius: 12 }} />
                </div>
                <div style={{ padding: "0 28px 24px", display: "flex", flexDirection: "column", gap: 10 }}>
                  {f.bullets.map((b, j) => (
                    <div key={j} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: t.iconBg, flexShrink: 0 }} />
                      <span style={{ fontSize: 22, color: t.titleColor, fontWeight: 600 }}>{b}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════
// SLIDE 4: OUTCOME — Light, highlight badge + green circle
// ═══════════════════════════════════════════════════════════════
const OUTCOME_ITEMS = [
  { task: "レポート作成", before: "3時間", after: "30分", tool: "ChatGPT", pct: 83 },
  { task: "市場調査", before: "丸1日", after: "2時間", tool: "Genspark + Mapify", pct: 75 },
  { task: "広告デザイン", before: "外注2週間", after: "30分", tool: "Canva AI", pct: 95 },
  { task: "議事録作成", before: "2時間", after: "5分", tool: "tl;dv", pct: 96 },
  { task: "プレゼン資料", before: "6時間", after: "1時間", tool: "Gamma", pct: 83 },
];

const OutcomeSlide: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const lp = lineP(frame, fps, 0.5, 1.0);
  return (
    <AbsoluteFill style={{ opacity: env(frame, dur), fontFamily, background: C.bgLight }}>
      <DotGrid />
      <div style={{ display: "flex", flexDirection: "column", padding: "48px 48px", height: "100%", justifyContent: "space-between" }}>
        {/* Top */}
        <div>
          <div style={rv(frame, fps, 0.5)}><Badge text="OUTCOME" /></div>
          <div style={{ ...rv(frame, fps, 1.5), fontSize: 72, fontWeight: 800, color: C.textDark, lineHeight: 1.15, letterSpacing: -2, marginTop: 12 }}>AI活用で業務時間を40%削減できる</div>
          <div style={rv(frame, fps, 2.5)}><AL p={lp} style={{ marginTop: 12 }} /></div>
        </div>
        {/* Before → After table */}
        <div style={{ display: "flex", flexDirection: "column", gap: 0, ...rv(frame, fps, 3.5) }}>
          {/* Header */}
          <div style={{ display: "flex", padding: "14px 24px", background: C.accent, borderRadius: "14px 14px 0 0" }}>
            <span style={{ flex: "0 0 220px", fontSize: 22, fontWeight: 700, color: "#fff" }}>業務</span>
            <span style={{ flex: "0 0 180px", fontSize: 22, fontWeight: 700, color: "#fff" }}>Before</span>
            <span style={{ flex: "0 0 40px", fontSize: 22, color: "rgba(255,255,255,0.6)" }}>→</span>
            <span style={{ flex: "0 0 180px", fontSize: 22, fontWeight: 700, color: "#fff" }}>After</span>
            <span style={{ flex: "0 0 260px", fontSize: 22, fontWeight: 700, color: "#fff" }}>ツール</span>
            <span style={{ flex: 1, fontSize: 22, fontWeight: 700, color: "#fff", textAlign: "right" }}>削減率</span>
          </div>
          {OUTCOME_ITEMS.map((item, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", padding: "16px 24px", background: i % 2 === 0 ? "rgba(67,97,238,0.04)" : "#fff", borderLeft: `1px solid ${C.border}`, borderRight: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}`, ...(i === OUTCOME_ITEMS.length - 1 ? { borderRadius: "0 0 14px 14px" } : {}), ...rv(frame, fps, 4.5 + i * 1.5) }}>
              <span style={{ flex: "0 0 220px", fontSize: 26, fontWeight: 700, color: C.textDark }}>{item.task}</span>
              <span style={{ flex: "0 0 180px", fontSize: 26, color: "#EF4444", fontWeight: 600 }}>{item.before}</span>
              <span style={{ flex: "0 0 40px", fontSize: 26, color: C.textMuted }}>→</span>
              <span style={{ flex: "0 0 180px", fontSize: 26, color: C.green, fontWeight: 700 }}>{item.after}</span>
              <span style={{ flex: "0 0 260px", fontSize: 22, color: C.textSub }}>{item.tool}</span>
              <span style={{ flex: 1, fontSize: 32, fontWeight: 800, color: C.accent, textAlign: "right" }}>{item.pct}%</span>
            </div>
          ))}
        </div>
        {/* Bottom highlight */}
        <div style={{ ...rv(frame, fps, 12.0), display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "18px 56px", background: C.accent, borderRadius: 14 }}>
            <span style={{ fontSize: 34, fontWeight: 800, color: "#fff" }}>平均業務効率 40%向上 ― 導入初月から効果を実感</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════
// SLIDE 5: CURRICULUM — Split + 2×3 grid
// ═══════════════════════════════════════════════════════════════
const CHAPTERS = [
  { title: "生成AIの基礎知識", lines: ["ChatGPT…分析、戦略案のアイデア出し", "Writesonic…テキスト作成", "Canva…広告ビジュアル制作"] },
  { title: "AI×市場調査", lines: ["Genspark…市場調査パート", "Mapify…マインドマップ自動生成", "Napkin AI…調査内容から図解生成", "ChatGPT/Canvas…企画書を作る"] },
  { title: "AI×業務効率化", lines: ["tl;dv…議事録業務などの効率化", "Notion AI…ドキュメント作成", "ChatGPT/GPTs…自社独自の情報を学んだAI上司"] },
  { title: "AI×コンテンツ制作", lines: ["イルシル/Gamma…営業資料の自動作成", "NoLang…新商品のプロモーション動画", "ImageFX…画像作成"] },
  { title: "活用方法まとめ", lines: ["ChatGPTの活用方法のまとめ", "Writesonicの活用方法のまとめ", "Mapify、Napkin AIの活用方法のまとめ"] },
  { title: "総合実践演習", lines: ["記憶を深め実践するChatGPTの活用", "記憶を深め実践するCanvaの活用", "記憶を深め実践するGenspark の活用"] },
];
const CH_BG = ["#4361ee", "#5a75f0", "#3451d1", "#6b83f2", "#4361ee", "#5a75f0"];

const CurriculumSlide: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const lp = lineP(frame, fps, 0.5, 1.1);
  const subOp = interpolate(frame, [1.5 * fps, 2 * fps], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: env(frame, dur), fontFamily, background: C.bgLight }}>
      <DotGrid />
      <div style={{ display: "flex", width: "100%", height: "100%" }}>
        {/* Left panel */}
        <div style={{ flex: "0 0 360px", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 28px", gap: 8, ...rv(frame, fps, 0.5) }}>
          <div style={{ fontSize: 48, fontWeight: 800, color: C.textDark, lineHeight: 1.2, letterSpacing: -1.5 }}>各章で学べるAIと<br />活用方法</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: C.accent, letterSpacing: 2, textTransform: "uppercase" as const, marginTop: 16, opacity: subOp, lineHeight: 1.6 }}>AI LEARNED IN<br />EACH CHAPTER</div>
          <AL p={lp} style={{ marginTop: 8 }} />
          <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 8, ...rv(frame, fps, 0.8) }}>
            <span style={{ fontSize: 19, color: C.textSub, lineHeight: 1.5 }}>標準学習時間：約11時間28分</span>
            <span style={{ fontSize: 19, color: C.textSub, lineHeight: 1.5 }}>収録カリキュラム：動画81本</span>
            <span style={{ fontSize: 19, color: C.textSub, lineHeight: 1.5 }}>全動画 120日間見放題</span>
          </div>
        </div>
        {/* Right — 2×3 grid */}
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr 1fr", gap: 24, padding: "20px 20px 20px 0" }}>
          {CHAPTERS.map((ch, i) => (
            <div key={i} style={{ background: CH_BG[i], borderRadius: 14, padding: "16px 20px", display: "flex", alignItems: "flex-start", gap: 10, position: "relative", overflow: "hidden", boxShadow: "0 2px 12px rgba(67,97,238,0.15)", ...rvScale(frame, fps, 1.5 + i * 1.5) }}>
              <div style={{ fontSize: 40, fontWeight: 800, color: "rgba(255,255,255,0.25)", lineHeight: 1, flexShrink: 0, minWidth: 40, textAlign: "center" }}>
                {i + 1}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#fff", lineHeight: 1.2, marginBottom: 8, borderBottom: "1px solid rgba(255,255,255,0.25)", paddingBottom: 6 }}>{ch.title}</div>
                {ch.lines.map((line, j) => (
                  <div key={j} style={{ fontSize: 24, fontWeight: 400, color: "rgba(255,255,255,0.92)", lineHeight: 1.45 }}>{line}</div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════
// SLIDE 6: TOOLS — 3×2 logo grid
// ═══════════════════════════════════════════════════════════════
const TOOLS = [
  { name: "ChatGPT", image: "images/html-pres/logo-chatgpt.png", color: C.accent },
  { name: "Canva", image: "images/html-pres/logo-canva.png", color: C.accent },
  { name: "Gamma", image: "images/html-pres/logo-gamma.png", color: C.amber },
  { name: "NapkinAI", image: "images/html-pres/logo-napkinai.png", color: C.green },
  { name: "NoLang", image: "images/html-pres/logo-nolang.png", color: C.purple },
  { name: "Notion AI", image: "images/html-pres/logo-notion.png", color: C.bgDark },
];

const ToolsSlide: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const lp = lineP(frame, fps, 2.0, 3.5);
  return (
    <AbsoluteFill style={{ opacity: env(frame, dur), fontFamily, background: C.bgLight }}>
      <DotGrid />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, height: "100%", padding: "0px 32px" }}>
        <div style={{ textAlign: "center" }}>
          <div style={rv(frame, fps, 0.5)}><Badge text="TOOLS" /></div>
          <div style={{ ...rv(frame, fps, 1.5), fontSize: 56, fontWeight: 800, color: C.textDark, letterSpacing: -2, marginTop: 12, lineHeight: 1.2 }}>業界トップクラスの<br />AIツールを実務で使いこなす</div>
          <div style={{ ...rv(frame, fps, 2.5), display: "flex", justifyContent: "center" }}><AL p={lp} style={{ marginTop: 12 }} /></div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 36, width: 1400 }}>
          {TOOLS.map((t, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, ...rvScale(frame, fps, 3.5 + i * 1.0) }}>
              <div style={{ width: 200, height: 200, borderRadius: 36, background: C.bgWhite, border: `1px solid ${C.border}`, boxShadow: "0 4px 20px rgba(0,0,0,0.06)", display: "flex", justifyContent: "center", alignItems: "center", overflow: "hidden", padding: 16 }}>
                <Img src={staticFile(t.image)} style={{ width: 150, height: 150, objectFit: "contain" as const }} />
              </div>
              <span style={{ fontSize: 30, fontWeight: 600, color: C.textSub }}>{t.name}</span>
            </div>
          ))}

        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════
// SLIDE 7: STATS — Dark, big numbers
// ═══════════════════════════════════════════════════════════════
const STATS = [
  { target: 200, suffix: "社+", label: "導入企業数" },
  { target: 40, suffix: "%UP", label: "業務効率向上" },
  { target: 98, suffix: "%", label: "受講満足度" },
  { target: 92, suffix: "%", label: "継続率" },
];

const StatsSlide: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  return (
    <AbsoluteFill style={{ opacity: env(frame, dur), fontFamily, background: C.bgDark }}>
      {/* Background glow */}
      <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: 800, height: 800, borderRadius: "50%", background: `radial-gradient(circle, ${C.accentGlow} 0%, transparent 60%)`, pointerEvents: "none" as const }} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 44, height: "100%", padding: "0px 32px" }}>
        <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <div style={rv(frame, fps, 0.5)}><Badge text="EVIDENCE" variant="glow" /></div>
          <div style={{ ...rv(frame, fps, 1.5), fontSize: 56, fontWeight: 800, color: C.textLight, lineHeight: 1.2, letterSpacing: -2 }}>受講者の98%が<br />「業務に即活用できた」と回答</div>
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 36 }}>
          {STATS.map((st, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "36px 44px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, minWidth: 220, ...rvScale(frame, fps, 3.0 + i * 1.5) }}>
              <div style={{ fontSize: 108, fontWeight: 800, color: C.accent, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{countUp(frame, fps, st.target, 3.5 + i * 1.5)}</div>
              <div style={{ fontSize: 32, fontWeight: 500, color: C.textSlate }}>{st.suffix}</div>
              <div style={{ fontSize: 20, fontWeight: 500, color: C.textSlate, letterSpacing: 1, textTransform: "uppercase" as const }}>{st.label}</div>
            </div>
          ))}
        </div>
        <div style={{ ...rv(frame, fps, 10.0), display: "inline-flex", padding: "18px 48px", background: `linear-gradient(135deg, ${C.accent}, ${C.purple})`, borderRadius: 14 }}>
          <span style={{ fontSize: 28, fontWeight: 800, color: "#fff" }}>研修後3ヶ月で平均40%の効率向上を実現</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════
// SLIDE 8: PRICING — 3 cards
// ═══════════════════════════════════════════════════════════════
const PLANS = [
  { name: "ライト", price: "¥9,800", period: "/月額", features: ["動画コンテンツ全章", "メールサポート", "修了証発行", "今なら初月50%OFF"] },
  { name: "スタンダード", price: "¥19,800", period: "/月額", rec: true, features: ["動画コンテンツ全章", "チャットサポート無制限", "月2回の個別コンサル", "導入支援プログラム", "今なら初月50%OFF"] },
  { name: "エンタープライズ", price: "個別見積り", features: ["カスタムカリキュラム", "オンサイト研修対応", "専任コンサルタント", "KPI設計支援", "効果測定レポート"] },
];

const PricingSlide: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const lp = lineP(frame, fps, 1.0, 2.5);
  return (
    <AbsoluteFill style={{ opacity: env(frame, dur), fontFamily, background: C.bgLight }}>
      <DotGrid />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24, padding: "0px 36px", height: "100%", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ ...rv(frame, fps, 0.5), fontSize: 56, fontWeight: 800, color: C.textDark, lineHeight: 1.2, letterSpacing: -2 }}>月額9,800円から始められる<br />圧倒的コストパフォーマンス</div>
          <div style={{ ...rv(frame, fps, 1.5), display: "flex", justifyContent: "center" }}><AL p={lp} style={{ marginTop: 10 }} /></div>
        </div>
        <div style={{ display: "flex", gap: 20, width: "100%", maxWidth: 1400, alignItems: "stretch" }}>
          {PLANS.map((pl, i) => {
            const isRec = pl.rec;
            return (
              <div key={i} style={{
                flex: 1, background: isRec ? C.accent : C.bgWhite, borderRadius: 20,
                border: isRec ? "none" : `1px solid ${C.border}`,
                padding: "32px 32px", display: "flex", flexDirection: "column", gap: 16,
                boxShadow: isRec ? "0 8px 32px rgba(67,97,238,0.2)" : "0 2px 12px rgba(0,0,0,0.04)",
                position: "relative", ...rvScale(frame, fps, 3.0 + i * 2.5),
                transform: `${rvScale(frame, fps, 3.0 + i * 2.5).transform}${isRec ? " translateY(-4px)" : ""}`,
              }}>
                {isRec && <div style={{ position: "absolute", top: -16, left: "50%", transform: "translateX(-50%)", padding: "6px 20px", borderRadius: 100, background: C.amber, fontSize: 14, fontWeight: 800, color: "#fff", letterSpacing: 1, whiteSpace: "nowrap" as const }}>RECOMMENDED</div>}
                <div style={{ fontSize: 20, fontWeight: 500, color: isRec ? "rgba(255,255,255,0.7)" : C.textMuted, letterSpacing: 1, textTransform: "uppercase" as const }}>{pl.name}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                  <span style={{ fontSize: 52, fontWeight: 800, color: isRec ? "#fff" : C.textDark, lineHeight: 1 }}>{pl.price}</span>
                  {pl.period && <span style={{ fontSize: 20, fontWeight: 400, color: isRec ? "rgba(255,255,255,0.6)" : C.textMuted }}>{pl.period}</span>}
                </div>
                <div style={{ width: "100%", height: 1, background: isRec ? "rgba(255,255,255,0.2)" : C.border }} />
                <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
                  {pl.features.map((f, j) => (
                    <div key={j} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: isRec ? "rgba(255,255,255,0.5)" : C.accent, flexShrink: 0 }} />
                      <span style={{ fontSize: 22, color: isRec ? "rgba(255,255,255,0.9)" : C.textSub, lineHeight: 1.5 }}>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════
// SLIDE 9: CASE STUDY — Dark, bold metric
// ═══════════════════════════════════════════════════════════════
const CaseStudySlide: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const lp = lineP(frame, fps, 3.5, 5.0);
  return (
    <AbsoluteFill style={{ opacity: env(frame, dur), fontFamily, background: C.bgDark }}>
      <div style={{ display: "flex", gap: 32, padding: "0px 56px", height: "100%", position: "relative" }}>
        {/* Vertical accent bar */}
        <div style={{ position: "absolute", left: 40, top: "10%", width: 5, height: "80%", background: `linear-gradient(180deg, ${C.accent}, rgba(67,97,238,0.2))`, borderRadius: 2 }} />
        {/* Left content */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 20 }}>
          <div style={rv(frame, fps, 0.5)}><Badge text="CASE STUDY" variant="glow" /></div>
          <div style={{ ...rv(frame, fps, 1.5), display: "inline-flex", alignItems: "baseline", gap: 8 }}>
            <span style={{ fontSize: 140, fontWeight: 800, color: C.accent, lineHeight: 1 }}>75</span>
            <span style={{ fontSize: 40, fontWeight: 500, color: C.textSlate }}>%短縮</span>
          </div>
          <div style={{ ...rv(frame, fps, 3.0), fontSize: 52, fontWeight: 800, color: C.textLight, lineHeight: 1.2, letterSpacing: -2 }}>営業チームの提案書作成時間を<br />75%短縮した事例</div>
          <div style={rv(frame, fps, 4.0)}><AL p={lp} /></div>
          <BulletList items={["従業員50名の製造業：提案書1件6時間 → 1.5時間に", "ChatGPT + Gamma + Canvaを営業フローに導入", "月120時間の削減分を顧客対応に転換し売上15%増"]} frame={frame} fps={fps} baseDelay={5.0} light />
          <div style={{ ...rv(frame, fps, 10.0), display: "inline-flex", padding: "16px 44px", background: `linear-gradient(135deg, ${C.accent}, ${C.purple})`, borderRadius: 14, marginTop: 8 }}>
            <span style={{ fontSize: 28, fontWeight: 800, color: "#fff" }}>導入3ヶ月で投資回収を達成</span>
          </div>
        </div>
        {/* Right — Before/After chart */}
        <div style={{ flex: "0 0 460px", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 16, ...rv(frame, fps, 3.5) }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: C.textLight, textAlign: "center" }}>提案書作成時間の変化</div>
          <svg width="400" height="380" viewBox="0 0 400 380">
            {/* Y-axis labels */}
            {[0, 2, 4, 6].map((v, i) => (
              <React.Fragment key={i}>
                <text x="45" y={320 - (v / 6) * 260} fill={C.textSlate} fontSize="16" textAnchor="end" dominantBaseline="middle" fontFamily={fontFamily}>{v}h</text>
                <line x1="55" y1={320 - (v / 6) * 260} x2="380" y2={320 - (v / 6) * 260} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
              </React.Fragment>
            ))}
            {/* Before bar — 6h */}
            {(() => { const barH = interpolate(frame, [4.0 * fps, 5.5 * fps], [0, (6 / 6) * 260], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); return (
              <React.Fragment>
                <rect x="100" y={320 - barH} width="90" height={barH} rx="8" fill="url(#caseBarBefore)" />
                {barH > 10 && <text x="145" y={320 - barH - 14} fill="#EF4444" fontSize="30" fontWeight="800" textAnchor="middle" fontFamily={fontFamily}>6h</text>}
                <text x="145" y="352" fill={C.textSlate} fontSize="20" fontWeight="600" textAnchor="middle" fontFamily={fontFamily}>Before</text>
              </React.Fragment>
            ); })()}
            {/* After bar — 1.5h */}
            {(() => { const barH = interpolate(frame, [5.0 * fps, 6.5 * fps], [0, (1.5 / 6) * 260], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); return (
              <React.Fragment>
                <rect x="240" y={320 - barH} width="90" height={barH} rx="8" fill="url(#caseBarAfter)" />
                {barH > 10 && <text x="285" y={320 - barH - 14} fill="#10B981" fontSize="30" fontWeight="800" textAnchor="middle" fontFamily={fontFamily}>1.5h</text>}
                <text x="285" y="352" fill={C.textSlate} fontSize="20" fontWeight="600" textAnchor="middle" fontFamily={fontFamily}>After</text>
              </React.Fragment>
            ); })()}
            {/* 75% reduction arrow */}
            {frame > 7.0 * fps && (() => { const arrOp = interpolate(frame, [7.0 * fps, 7.8 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); return (
              <React.Fragment>
                <line x1="195" y1={320 - (6 / 6) * 260 + 20} x2="235" y2={320 - (1.5 / 6) * 260 - 10} stroke={C.accent} strokeWidth="2.5" strokeDasharray="6,4" opacity={arrOp} markerEnd="url(#arrowDown)" />
                <rect x="170" y={320 - (3.75 / 6) * 260 - 20} width="96" height="36" rx="18" fill={C.accent} opacity={arrOp} />
                <text x="218" y={320 - (3.75 / 6) * 260 + 3} fill="#fff" fontSize="18" fontWeight="800" textAnchor="middle" fontFamily={fontFamily} opacity={arrOp}>-75%</text>
              </React.Fragment>
            ); })()}
            <defs>
              <linearGradient id="caseBarBefore" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#EF4444" />
                <stop offset="100%" stopColor="rgba(239,68,68,0.5)" />
              </linearGradient>
              <linearGradient id="caseBarAfter" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="100%" stopColor="rgba(16,185,129,0.5)" />
              </linearGradient>
              <marker id="arrowDown" markerWidth="10" markerHeight="7" refX="5" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill={C.accent} />
              </marker>
            </defs>
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════
// SLIDE 10: CTA — Typographic hero
// ═══════════════════════════════════════════════════════════════
const CTASlide: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const lineW = interpolate(frame, [0.5 * fps, 3.0 * fps], [0, 400], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulseS = spring({ frame: frame - 6.0 * fps, fps, config: { damping: 8, stiffness: 60, mass: 1 } });
  const btnScale = 1 + interpolate(pulseS, [0, 1], [0, 0.04]);
  return (
    <AbsoluteFill style={{ opacity: env(frame, dur), fontFamily, background: C.bgDark }}>
      {/* Radial glow */}
      <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: 800, height: 800, borderRadius: "50%", background: `radial-gradient(circle, rgba(67,97,238,0.1) 0%, transparent 60%)`, pointerEvents: "none" as const }} />
      {/* Top line */}
      <div style={{ position: "absolute", top: 80, left: "50%", transform: "translateX(-50%)", width: lineW, height: 1, background: "rgba(67,97,238,0.25)" }} />
      {/* Bottom line */}
      <div style={{ position: "absolute", bottom: 80, left: "50%", transform: "translateX(-50%)", width: lineW, height: 1, background: "rgba(67,97,238,0.25)" }} />
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 48, height: "100%", textAlign: "center" }}>
        <div style={{ ...rv(frame, fps, 1.0), fontSize: 88, fontWeight: 800, color: C.textLight, lineHeight: 1.15, letterSpacing: -3 }}>今日始めれば、3ヶ月後には<br />AIを使いこなすチームになる</div>
        <div style={{ ...rv(frame, fps, 4.0), display: "inline-flex", padding: "28px 80px", background: `linear-gradient(135deg, ${C.accent}, ${C.purple})`, borderRadius: 22, boxShadow: `0 8px 32px rgba(67,97,238,0.35)`, transform: `scale(${btnScale})` }}>
          <span style={{ fontSize: 42, fontWeight: 800, color: "#fff" }}>まずは無料相談から</span>
        </div>
        <div style={{ ...rv(frame, fps, 7.0), display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 24, color: C.textSlate }}>https://dennoustudio.com</span>
          <span style={{ fontSize: 24, color: C.textSlate }}>info@dennoustudio.com | 03-XXXX-XXXX</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ═══════════════════════════════════════════════════════════════
// MAIN COMPOSITION
// ═══════════════════════════════════════════════════════════════
const SLIDES: { Component: React.FC; duration: number; audio?: string }[] = [
  { Component: CoverSlide, duration: 330, audio: "audio/html-pres/001_narrator.mp3" },       // 11s (audio 8.9s)
  { Component: ProblemSlide, duration: 450, audio: "audio/html-pres/002_narrator.mp3" },      // 15s (audio 12.6s)
  { Component: SolutionSlide, duration: 420, audio: "audio/html-pres/003_narrator.mp3" },     // 14s (audio 12.4s)
  { Component: OutcomeSlide, duration: 540, audio: "audio/html-pres/004_narrator.mp3" },      // 18s (audio 16.0s)
  { Component: CurriculumSlide, duration: 390, audio: "audio/html-pres/005_narrator.mp3" },   // 13s (audio 11.4s)
  { Component: ToolsSlide, duration: 330, audio: "audio/html-pres/006_narrator.mp3" },        // 11s (audio 9.1s)
  { Component: StatsSlide, duration: 390, audio: "audio/html-pres/007_narrator.mp3" },        // 13s (audio 11.1s)
  { Component: PricingSlide, duration: 480, audio: "audio/html-pres/008_narrator.mp3" },      // 16s (audio 13.5s)
  { Component: CaseStudySlide, duration: 420, audio: "audio/html-pres/009_narrator.mp3" },    // 14s (audio 12.5s)
  { Component: CTASlide, duration: 360, audio: "audio/html-pres/010_narrator.mp3" },          // 12s (audio 9.9s)
];

const OVERLAP = 15; // 0.5s crossfade

export const TOTAL_FRAMES = SLIDES.reduce((sum, s) => sum + s.duration, 0) - (SLIDES.length - 1) * OVERLAP;

export const HtmlPresentationVideo: React.FC = () => {
  // Pre-compute start frames for each slide
  const startFrames: number[] = [];
  let acc = 0;
  for (const slide of SLIDES) {
    startFrames.push(acc);
    acc += slide.duration - OVERLAP;
  }

  return (
    <AbsoluteFill>
      {/* ─── Visual content inside MonitorFrameV2 ─── */}
      <MonitorFrameV2>
        <AbsoluteFill style={{ background: C.bgDark }}>
          {SLIDES.map(({ Component, duration }, i) => (
            <Sequence key={`slide-${i}`} from={startFrames[i]} durationInFrames={duration}>
              <Component />
            </Sequence>
          ))}
        </AbsoluteFill>
      </MonitorFrameV2>

      {/* ─── Narration audio (outside monitor) ─── */}
      {SLIDES.map(({ duration, audio }, i) =>
        audio ? (
          <Sequence key={`audio-${i}`} from={startFrames[i]} durationInFrames={duration}>
            <Sequence from={15}>
              <Audio src={staticFile(audio)} />
            </Sequence>
          </Sequence>
        ) : null,
      )}

      {/* ─── BGM — looping throughout ─── */}
      <Audio src={staticFile("audio/html-pres/bgm.mp3")} loop volume={0.12} />
    </AbsoluteFill>
  );
};
