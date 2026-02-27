import { Composition } from "remotion";
import { TrainingVideo } from "./TrainingVideo";
import { DXServiceVideo } from "./DXServiceVideo";
import { HtmlPresentationVideo, TOTAL_FRAMES } from "./HtmlPresentationVideo";

// ─── Electric Studio V2 サンプル動画（10シーン、約2分） ───
// ppt-creator methodology: Pyramid Principle + Assertion-Evidence headings
// Structure: Conclusion → Problem → Solution → Evidence → CTA
// All headings are testable assertion sentences, not topic labels
const electricStudioSampleProps = {
  scenes: [
    // Scene 1: Cover (6s) — title-motion — Main conclusion upfront
    {
      mode: "title-motion",
      text: "",
      audio: "",
      titleText: "実践型AI研修",
      subtitle: "3ヶ月で業務効率を劇的に変える",
      durationInFrames: 180,
    },
    // Scene 2: Problem Statement (12s) — default + illust — Assertion: Why action is needed
    {
      mode: "default",
      text: "",
      audio: "",
      section: "PROBLEM",
      heading: "AI未導入の企業は\n競合に差をつけられている",
      illustration: "illust/worried_business.png",
      bullets: [
        "日本企業のAI活用率はわずか14%（米国の3分の1以下）",
        "「使い方がわからない」が導入障壁No.1",
        "AI未導入企業の生産性は導入企業より平均30%低い",
      ],
      durationInFrames: 360,
    },
    // Scene 3: Solution Overview (12s) — feature-cards — 3 components solve the problem
    {
      mode: "feature-cards",
      text: "",
      audio: "",
      section: "SOLUTION",
      heading: "3つの特長が「使えるAI力」を確実にする",
      features: [
        {
          title: "実践重視",
          description: "座学ゼロ。実際のAIツールを操作しながら、業務で即使えるスキルを体得する",
          icon: "01",
        },
        {
          title: "20種+ツール",
          description: "ChatGPT・Gemini・Canva等、業務に直結する主要AIツールを厳選して網羅",
          icon: "02",
        },
        {
          title: "段階的6章構成",
          description: "基礎知識から管理会計まで、無理なくステップアップできる体系的カリキュラム",
          icon: "03",
        },
      ],
      durationInFrames: 360,
    },
    // Scene 4: Opportunity/Goal (10s) — default + illust — What success looks like
    {
      mode: "default",
      text: "",
      audio: "",
      section: "OUTCOME",
      heading: "AI活用で業務時間を\n40%削減できる",
      illustration: "illust/ai_study.png",
      bullets: [
        "レポート作成：3時間 → 30分に短縮（ChatGPT）",
        "市場調査：丸1日 → 2時間で完了（Genspark + Mapify）",
        "広告デザイン：外注2週間 → 30分で自社制作（Canva AI）",
      ],
      highlight: { text: "業務効率 平均40%向上" },
      durationInFrames: 300,
    },
    // Scene 5: Table of Contents (14s) — chapter-list — Roadmap of 6 chapters
    {
      mode: "chapter-list",
      text: "",
      audio: "",
      heading: "全6章で「知る」から\n「使いこなす」まで",
      chapters: [
        { title: "生成AIの基礎知識", description: "ChatGPT…分析・戦略案\nWritesonic…テキスト作成\nCanva…広告ビジュアル制作" },
        { title: "AI×市場調査", description: "Genspark…市場調査\nMapify…マインドマップ生成\nNapkin AI…図解自動生成" },
        { title: "AI×業務効率化", description: "tl;dv…議事録の自動化\nNotion AI…ドキュメント作成\nGPTs…自社独自AIアシスタント" },
        { title: "AI×コンテンツ制作", description: "Gamma…営業資料の自動作成\nNoLang…プロモーション動画\nImageFX…画像生成" },
        { title: "活用方法まとめ", description: "主要ツールの実践テクニック\n業務別ベストプラクティス\n効果測定の方法" },
        { title: "総合実践演習", description: "実務シナリオでの総合演習\n複数ツールの連携活用\n成果発表・フィードバック" },
      ],
      durationInFrames: 420,
    },
    // Scene 6: Evidence - Tools (10s) — logo-burst — Tool comparison/coverage
    {
      mode: "logo-burst",
      text: "",
      audio: "",
      heading: "業界トップクラスの\nAIツールを実務で使いこなす",
      logos: [
        { name: "ChatGPT", image: "images/logo-chatgpt.png" },
        { name: "Canva", image: "images/logo-canva.png" },
        { name: "Gamma", image: "images/logo-gamma.png" },
        { name: "NapkinAI", image: "images/logo-napkinai.png" },
        { name: "NoLang", image: "images/logo-nolang.png" },
        { name: "Notion AI", image: "images/logo-notion.png" },
      ],
      durationInFrames: 300,
    },
    // Scene 7: KPI Dashboard (12s) — stats-grid — Evidence with big numbers
    {
      mode: "stats-grid",
      text: "",
      audio: "",
      section: "EVIDENCE",
      heading: "受講者の98%が\n「業務に即活用できた」と回答",
      stats: [
        { value: "200", label: "導入企業数", suffix: "社+" },
        { value: "40", label: "業務効率向上", suffix: "%UP" },
        { value: "98", label: "受講満足度", suffix: "%" },
        { value: "92", label: "継続率", suffix: "%" },
      ],
      highlight: { text: "研修後3ヶ月で平均40%の効率向上を実現" },
      durationInFrames: 360,
    },
    // Scene 8: Pricing Comparison (12s) — pricing — Cost-effectiveness assertion
    {
      mode: "pricing",
      text: "",
      audio: "",
      heading: "月額9,800円から始められる\n圧倒的コストパフォーマンス",
      plans: [
        {
          name: "ライト",
          price: "¥9,800",
          period: "月額",
          features: ["動画コンテンツ全章", "メールサポート", "修了証発行", "今なら初月50%OFF"],
        },
        {
          name: "スタンダード",
          price: "¥19,800",
          period: "月額",
          recommended: true,
          features: ["動画コンテンツ全章", "チャットサポート無制限", "月2回の個別コンサル", "導入支援プログラム", "今なら初月50%OFF"],
        },
        {
          name: "エンタープライズ",
          price: "個別見積り",
          features: ["カスタムカリキュラム", "オンサイト研修対応", "専任コンサルタント", "KPI設計支援", "効果測定レポート"],
        },
      ],
      durationInFrames: 360,
    },
    // Scene 9: Case Study (10s) — default fullwidth — Real-world proof
    {
      mode: "default",
      text: "",
      audio: "",
      section: "CASE STUDY",
      heading: "営業チームの提案書作成時間を\n75%短縮した事例",
      bullets: [
        "従業員50名の製造業：提案書作成に1件6時間 → 1.5時間に",
        "ChatGPT + Gamma + Canvaを営業フローに導入",
        "月120時間の削減分を顧客対応に転換し売上15%増",
      ],
      highlight: { text: "導入3ヶ月で投資回収を達成" },
      durationInFrames: 300,
    },
    // Scene 10: Conclusion & CTA (9s) — cta — Restate conclusion + clear action
    {
      mode: "cta",
      text: "",
      audio: "",
      heading: "今日始めれば、3ヶ月後には\nAIを使いこなすチームになる",
      ctaText: "まずは無料相談から",
      ctaUrl: "https://dennoustudio.com",
      contactInfo: "info@dennoustudio.com | 03-XXXX-XXXX",
      durationInFrames: 270,
    },
  ],
  bgm: "",
  bgmVolume: 0,
  watermark: false as string | false,
  designPreset: "electric-studio",
};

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
        id="ElectricStudioSample"
        component={DXServiceVideo}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={electricStudioSampleProps}
        calculateMetadata={({ props }) => {
          const total = props.scenes.reduce(
            (sum: number, s: { durationInFrames?: number }) =>
              sum + (s.durationInFrames ?? 300),
            0,
          );
          return { durationInFrames: total || 900 };
        }}
      />
      <Composition
        id="HtmlPresentation"
        component={HtmlPresentationVideo}
        durationInFrames={TOTAL_FRAMES}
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