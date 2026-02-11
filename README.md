# Remotion AI Video Generator

Claude Code + Remotion で、テーマを伝えるだけで紹介動画を全自動生成するプロジェクトです。

## できること

「DX研修サービスの紹介動画を作って」のように伝えるだけで、以下を全自動で実行します:

1. **シナリオ設計** - テーマに合わせた10シーン構成を自動設計
2. **台本生成** - ナレーション・会話劇のセリフを自動生成
3. **TTS音声生成** - ElevenLabs APIで日本語ナレーション音声を生成
4. **画像生成** - Gemini Imagen / Nano Banana Pro でスライド・アバター画像を生成
5. **動画レンダリング** - Remotion (React) で1920x1080の動画をレンダリング

### 出力サンプル

- 10シーン構成、約4分の紹介動画
- ナビゲーターキャラによるナレーション
- 漫画風の会話劇（Before/After）
- ロゴ一覧・カリキュラム紹介・CTA
- BGM付き

## 7つのシーンモード

| モード | 用途 |
|--------|------|
| `title-motion` | タイトル & キャッチコピー |
| `comic-dialogue` | 漫画吹き出し会話劇 |
| `chapter-list` | カリキュラム / 機能一覧 |
| `logo-burst` | ロゴ / ツール一覧表示 |
| `mockup-display` | モックアップ / スライド画像表示 |
| `default` | 汎用（画像 + 字幕） |
| `cta` | エンディングCTA |

## セットアップ

### 必要なもの

- **Node.js** 18+
- **Claude Code** (`npm install -g @anthropic-ai/claude-code`)
  - Anthropic Claude Pro/Max サブスクリプション
- **ElevenLabs API Key** (TTS音声生成)
- **Google Gemini API Key** (画像生成)
- **ffprobe** (`brew install ffmpeg`)

### インストール

```bash
# リポジトリをクローン
git clone https://github.com/YOUR_USERNAME/remotion-ai-video-generator.git
cd remotion-ai-video-generator

# 依存関係のインストール
npm install

# 環境変数を設定
cp .env.example .env
# .env を編集して API キーを入力
```

### スキルのインストール

```bash
# Claude Code のスキルディレクトリにコピー
mkdir -p ~/.claude/skills/video-auto-generator
cp skills/video-auto-generator/SKILL.md ~/.claude/skills/video-auto-generator/

mkdir -p ~/.claude/skills/tts-elevenlabs
cp -r skills/tts-elevenlabs/* ~/.claude/skills/tts-elevenlabs/
```

### 使い方

```bash
# Claude Code を起動
claude

# テーマを伝えるだけ！
> DX研修サービスの紹介動画を4分で作って
```

Claude Code が自動でシナリオ設計 → 台本 → TTS → 画像 → レンダリングを実行します。

### 手動コマンド

```bash
# Remotion Studio でプレビュー
npm run dev

# 動画をレンダリング
npx remotion render DXServiceVideo out/output.mp4 \
  --props=agent-output/video-YYYYMMDD-topic/video-script.json

# TypeScript チェック
npx tsc --noEmit
```

## プロジェクト構成

```
remotion-ai-video-generator/
├── src/
│   ├── Root.tsx                    # Remotion ルート
│   ├── DXServiceVideo.tsx          # メインComposition
│   ├── constants.ts                # レイアウト定数
│   ├── components/
│   │   ├── Navigator.tsx           # ナビゲーターキャラ
│   │   ├── SubtitleBox.tsx         # テロップ表示
│   │   ├── GradientBackground.tsx  # 背景グラデーション
│   │   └── scenes/                 # 各シーンコンポーネント
│   │       ├── TitleMotionScene.tsx
│   │       ├── ComicDialogueScene.tsx
│   │       ├── ChapterListScene.tsx
│   │       ├── LogoBurstScene.tsx
│   │       ├── MockupDisplayScene.tsx
│   │       ├── CTAScene.tsx
│   │       └── DefaultScene.tsx
│   └── utils/
│       ├── animation.ts
│       └── color.ts
├── public/                         # アセット
│   ├── parts/                      # TTS音声 (.mp3)
│   ├── images/                     # 画像素材 (.png)
│   ├── bgm_*.mp3                   # BGM
│   └── chara_*.png                 # キャラクター画像
├── skills/                         # Claude Code スキル定義
│   ├── video-auto-generator/
│   │   └── SKILL.md
│   └── tts-elevenlabs/
│       ├── SKILL.md
│       ├── config/voices.json
│       └── scripts/
│           ├── batch-tts.js
│           └── generate.js
├── .env.example                    # API キー設定例
├── package.json
├── tsconfig.json
└── remotion.config.ts
```

## 動画生成パイプライン

```
ユーザー「〜の動画を作って」
  │
  ├─ Step 1: シナリオ設計 → scenario.json
  ├─ Step 2: セリフ生成 → dialogue.json
  ├─ Step 3: TTS音声生成 (ElevenLabs) → public/parts/*.mp3
  ├─ Step 4: 画像生成 (Gemini / Nano Banana Pro) → public/images/*.png
  ├─ Step 5: video-script.json 組立 (ffprobe → duration計算)
  └─ Step 6: Remotion レンダリング → out/*.mp4
```

## テーマ対応例

| テーマ | 構成例 |
|--------|--------|
| SaaS紹介 | サービス名 → 業務課題 → 機能一覧 → 連携ツール → ダッシュボード → CTA |
| 研修サービス | コース名 → 学習の悩み → カリキュラム → 学べるツール → LMS画面 → CTA |
| 採用動画 | 会社名 → 就活の不安 → 事業紹介 → 技術スタック → オフィス → エントリー |
| プロダクト紹介 | 製品名 → 従来の問題 → スペック → 特許/技術 → 製品画面 → 資料請求 |

## ライセンス

Remotion のライセンスについては [Remotion License](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md) を参照してください。
