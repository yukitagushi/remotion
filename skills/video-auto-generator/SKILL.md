---
name: video-auto-generator
description: テーマを伝えるだけで紹介動画を自動生成。シナリオ設計→セリフ生成→TTS音声→画像生成→Remotionレンダリングまで一気通貫。「〜な動画を作って」で発動。
---

# 動画自動生成スキル

## 概要
ユーザーが動画のテーマと尺を伝えるだけで、企画からレンダリングまで自動で紹介動画を生成する。
BtoBサービス紹介、研修コンテンツ、プロダクト紹介など幅広いテーマに対応。

## 発動条件
- 「〜な動画を作って」
- 「〜の動画を○分で作って」
- 「〜の紹介動画を作成して」
- 「〜について動画にして」
- 「〜のプロモーション動画」

## Input
- **必須**: テーマ（何についての動画か）
- **任意**: サービス名、ターゲット、特徴、トーン、参考資料、希望尺（デフォルト4分）

足りない情報はユーザーに質問して補完する。最低限聞くべき項目:
1. サービス/プロダクト名
2. ターゲット層（誰向け？）
3. 伝えたい特徴（3つ程度）

## Output
- `agent-output/video-{YYYYMMDD}-{topic}/video-script.json`
- `out/{topic}-v{N}.mp4` （レンダリング済み動画）

---

## 全自動パイプライン（6ステップ）

### Step 1: シナリオ設計
ユーザーの指示からセクション構成を設計する。

**出力**: `agent-output/video-{DATE}-{TOPIC}/work/scenario.json`
```json
{
  "title": "動画タイトル",
  "theme": "テーマ説明",
  "targetAudience": "ターゲット",
  "serviceName": "サービス名",
  "tone": "casual-business",
  "estimatedDuration": 240,
  "sections": [
    {
      "id": "title",
      "title": "セクション名",
      "displayTitle": "表示タイトル",
      "purpose": "このセクションの目的",
      "mode": "title-motion",
      "keyPoints": ["ポイント1", "ポイント2"]
    }
  ]
}
```

**7つのシーンモード:**
| mode | 用途 | 推奨配置 |
|------|------|---------|
| `title-motion` | タイトル＆キャッチコピー | 冒頭 |
| `comic-dialogue` | 漫画吹き出し会話劇 (before/after) | 課題提起・成果 |
| `chapter-list` | カリキュラム/機能一覧 | 中盤 |
| `logo-burst` | ロゴ/ツール一覧 | 中盤 |
| `mockup-display` | モックアップ/画面/スライド画像表示 | どこでも |
| `default` | 汎用（画像＋字幕） | どこでも |
| `cta` | エンディングCTA | 最後 |

**推奨構成（10シーン、約4分）:**
1. `title-motion` — タイトル+サービス紹介
2. `mockup-display` — 研修/サービスイメージのスライド画像
3. `comic-dialogue` (phase: before) — 課題提起
4. `chapter-list` — 機能/カリキュラム一覧
5. `mockup-display` — ハンズオン/使用イメージのスライド画像
6. `logo-burst` — ツール/技術一覧
7. `comic-dialogue` (phase: after) — 導入後の変化
8. `mockup-display` — 画面イメージ（LMS、ダッシュボード等）
9. `mockup-display` — 導入成果/データのスライド画像
10. `cta` — お問い合わせ

> mockup-displayシーンを挟むことで視覚的な変化が生まれ、飽きさせない構成になる

### Step 2: セリフ・会話劇生成
シナリオから1シーン1ナレーション（80-150文字、約10-30秒）を生成。
comic-dialogueシーンは導入ナレーション＋各吹き出しテキストも生成。

**⚠️ 最重要ルール: テロップ＝台本＝音声は完全一致させる**
- dialogue.json（台本）のテキスト → video-script.json（テロップ `text`/`bubble`）にそのまま使う
- 音声もdialogue.jsonのテキストで生成する
- テロップを短縮版にしない。台本のフルテキストをそのままテロップに使う
- この3つが不一致だと「テロップと音声が違う」問題が発生する

**出力**: `agent-output/video-{DATE}-{TOPIC}/work/dialogue.json`
```json
{
  "mode": "narration-with-dialogue",
  "navigatorId": "dx-navigator",
  "segments": [
    {
      "type": "narration",
      "speaker": "dx-navigator",
      "text": "ナレーションテキスト（80-150文字）",
      "sectionId": "title",
      "durationHint": 28
    },
    {
      "type": "comic",
      "sectionId": "problem",
      "phase": "before",
      "narrationBefore": "導入ナレーション",
      "dialogues": [
        {
          "speaker": "新人",
          "bubble": "吹き出しテキスト",
          "position": "left",
          "emotion": "worried"
        }
      ]
    }
  ]
}
```

### Step 3: TTS音声生成
ElevenLabs APIで全音声を生成。

**重要: 全音声で同一のvoice_idとmodel_idを使用すること**
- voice_id: voices.jsonで管理
- model_id: `eleven_v3`（必ず統一）
- voice_settings: `{ stability: 0.5, similarity_boost: 0.8 }`

**ナレーション（バッチ処理）:**
```bash
cd ~/remotion-training-video
node ~/.claude/skills/tts-elevenlabs/scripts/batch-tts.js \
  --input agent-output/video-{DATE}-{TOPIC}/work/dialogue.json \
  --output public/parts/ --concurrency 2
```

**会話劇セリフ（個別生成）:**
```bash
node ~/.claude/skills/tts-elevenlabs/scripts/generate.js \
  --text "セリフテキスト" \
  --output public/parts/comic_before_01_新人.mp3 \
  --voice 新人
```

**または直接curl（確実な方法）:**
```bash
curl -s "https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}" \
  -H "xi-api-key: $ELEVENLABS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"text":"テキスト","model_id":"eleven_v3","voice_settings":{"stability":0.5,"similarity_boost":0.8}}' \
  -o output.mp3
```

**音声設定（`~/.claude/skills/tts-elevenlabs/config/voices.json`）:**
- `dx-navigator` (RBnMinrYKeccY3vaUxlZ) — メインナレーター
- `新人` (TxGEqnHWrfWFTfGW9XjX) — 若い男性（Josh系）
- `先輩` (onwK4e9ZLuTAKqWW03F9) — 落ち着いた男性（Daniel系）

### Step 4: 画像生成

#### 4-A: スライド画像・人物イラスト — Nano Banana Pro（Chrome MCP経由）
複雑な画像（人物イラスト、スライド画像、LMSスクリーンショット等）はGemini ULTRAのNano Banana Proモデルで生成。

```
接続手順:
1. tabs_context_mcp + createIfEmpty: true でChrome MCP接続
2. Geminiタブにナビゲートしてプロンプト入力
3. 生成された画像をダウンロード
4. sips -s format png input.jpeg --out output.png でPNG変換
```

**生成する画像例:**
- ナビゲーターアバター: `public/chara_{navigator}-default.png`
  - 白背景で生成 → PIL/numpyで背景透過処理
- 会話劇アバター: `public/images/avatar-staff.png`, `avatar-manager.png`
- スライド画像: `public/images/slide-training.png` 等（16:9横長）
- LMSスクリーンショット: `public/images/lms-screenshot.png`

#### 4-B: ロゴ画像 — 公式サイトから実物取得
**AIで生成せず、必ず実物の公式ロゴを使う。** 以下の優先順位で取得:

1. **公式サイトfavicon/apple-touch-icon** — JSでlink[rel*="icon"]を取得→curlダウンロード
2. **Google Favicon API**: `https://www.google.com/s2/favicons?domain=DOMAIN&sz=256`
3. **WebCatalog CDN**: `https://cdn-1.webcatalog.io/catalog/APP/APP-icon-filled-256.png`
4. **og:image メタタグ** — JSでmeta[property="og:image"]を取得→curlダウンロード
5. **Wikipedia Commons** — 有名サービスのロゴPNG

```bash
# 全ロゴ256px正方形に統一
sips -Z 256 logo-*.png
```

#### 4-C: シンプルアイコン — Gemini Imagen 4.0 API
ロゴ以外のシンプルなアイコン・イラスト向け。

```bash
curl -s "https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict?key=$GEMINI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"instances":[{"prompt":"プロンプト"}],"parameters":{"sampleCount":1,"aspectRatio":"1:1"}}' \
  | python3 -c "import sys,json,base64; d=json.load(sys.stdin); open('/tmp/out.png','wb').write(base64.b64decode(d['predictions'][0]['bytesBase64Encoded']))"
```

#### ナビゲーター背景透過処理
```python
from PIL import Image
import numpy as np
img = Image.open('input.png').convert('RGBA')
data = np.array(img)
white_mask = (data[:,:,0] > 240) & (data[:,:,1] > 240) & (data[:,:,2] > 240)
data[white_mask, 3] = 0
result = Image.fromarray(data)
bbox = result.getbbox()
if bbox:
    result = result.crop(bbox)
result.save('output.png')
```

### Step 5: video-script.json 組立
音声ファイルのdurationをffprobeで測定し、最適なdurationInFramesとstartFrameを計算。

**durationInFrames計算ルール:**
- 各シーン: `ceil(最後の音声終了秒 * 30) + 30`（1秒バッファ）
- comic-dialogueシーン: ナレーター終了後、各セリフを15フレーム間隔で配置

**ffprobeでの音声長測定:**
```bash
ffprobe -v quiet -show_entries format=duration -of csv=p=0 file.mp3
```

**アセット存在確認（必須）:**
```bash
# 全audio/imageファイルの存在をチェック
for f in parts/*.mp3; do [ -f "public/$f" ] && echo "OK: $f" || echo "MISSING: $f"; done
for f in images/*.png; do [ -f "public/$f" ] && echo "OK: $f" || echo "MISSING: $f"; done
```

**出力**: `video-script.json`（Remotion propsファイル）

### Step 6: レンダリング
```bash
cd ~/remotion-training-video
npx tsc --noEmit  # TypeScriptコンパイルチェック
npx remotion render DXServiceVideo out/{topic}-v{N}.mp4 \
  --props=agent-output/video-{DATE}-{TOPIC}/video-script.json
```

レンダリング完了後:
- `agent-output/` にもコピー
- ファイルサイズと再生時間を報告

### BGM設定
- video-script.jsonの`bgm`フィールドにBGM名を指定
- ファイルは`public/bgm_{BGM名}.mp3`に配置（例: `bgm: "hibi-to-izumi"` → `public/bgm_hibi-to-izumi.mp3`）
- `bgmVolume`でボリューム調整（0.08〜0.12推奨、ナレーション邪魔しない程度）
- Remotion側で`loop`属性付きで再生されるため、短いBGMでもループする
- デフォルトBGM: `bgm_corporate-bright.mp3`（汎用ビジネス向け）
- ユーザーがBGM指定する場合: ダウンロードフォルダからコピー → `public/bgm_{名前}.mp3`

---

## 重要な定数・設定

### Remotionプロジェクト
- パス: `~/remotion-training-video/`
- Composition: `DXServiceVideo`
- FPS: 30
- 解像度: 1920x1080

### レイアウト定数（`src/constants.ts`）
```typescript
NAVIGATOR: { LEFT: 10, BOTTOM: -60, HEIGHT: 340, Z_INDEX: 101 }
SUBTITLE:  { LEFT: 240, RIGHT: 40, BOTTOM: 16, HEIGHT: 130 }
```

### tsconfig注意事項
- `noUnusedLocals: true` — 未使用importがあるとコンパイルエラー
- TypeScript (.tsx) プロジェクト
- Scene componentsの型: `Record<string, React.FC<{ scene: any }>>` でany許容

### API設定（`.env`）
- `ELEVENLABS_API_KEY` — ElevenLabs TTS
- `GEMINI_API_KEY` — Gemini Imagen 4.0

---

## テーマ対応ガイド

テーマに応じてシナリオを柔軟に変える:

| テーマ例 | title-motion | comic | chapter-list | logo-burst | mockup | cta |
|---------|-------------|-------|-------------|-----------|--------|-----|
| SaaS紹介 | サービス名 | 業務課題→解決 | 機能一覧 | 連携ツール | ダッシュボード | 無料トライアル |
| 研修サービス | コース名 | 学習の悩み→成長 | カリキュラム | 学べるツール | LMS画面 | 無料相談 |
| 採用動画 | 会社名 | 就活の不安→やりがい | 事業紹介 | 技術スタック | オフィス風景 | エントリー |
| プロダクト紹介 | 製品名 | 従来の問題→革新 | スペック | 特許/技術 | 製品画面 | 資料請求 |

---

## フロー図
```
ユーザー「〜の動画を○分で作って」
  ↓
Step1: シナリオ設計 → scenario.json → ユーザー確認
  ↓
Step2: セリフ生成 → dialogue.json
  ↓
Step3: TTS音声生成（ElevenLabs eleven_v3） → public/parts/*.mp3
  ↓
Step4: 画像生成
  ├─ スライド/人物 → Nano Banana Pro (Chrome MCP)
  ├─ ロゴ → 公式サイトから実物取得（favicon/WebCatalog/Google API）
  └─ アイコン → Gemini Imagen 4.0 API
  ↓
Step5: video-script.json組立（ffprobe → duration計算 → アセット確認）
  ↓
Step6: Remotionレンダリング → out/*.mp4
  ↓
プレビュー表示 → ユーザーフィードバック → 修正サイクル
```

---

## 修正対応パターン

| ユーザーの要望 | 対応方法 |
|-------------|---------|
| 声が違う/小さい | **同じvoice_id・model_id(eleven_v3)** でcurlで再生成 → duration再計算 → 再レンダリング |
| ロゴが実物と違う | 公式サイトからfavicon/apple-touch-icon取得 → 256pxにリサイズ → 再レンダリング |
| シーンを追加/削除 | scenario更新 → 新セリフTTS生成 → video-script.json更新 → 再レンダリング |
| 画像を変えたい | Nano Banana Pro or Gemini APIで再生成 → 再レンダリング |
| セリフを変えたい | TTS再生成 → duration再計算 → video-script.json更新 → 再レンダリング |
| 構成を変えたい | mockup-displayシーンの追加/削除で調整 → 再レンダリング |
| ナビゲーター位置 | constants.ts の NAVIGATOR 定数を調整 → 再レンダリング |
| BGM変更 | `public/bgm_{名前}.mp3`に配置 → video-script.jsonの`bgm`変更 → 再レンダリング |
| ポップ/ハイライトが邪魔 | annotationsやhighlightをJSONから削除 → 再レンダリング |

### ⚠️ mockup-displayのannotations注意
- `annotations`（ポップ表示）は画面上に青丸＋ラベルを重ねて表示する機能
- 実際の画像が十分情報を伝えている場合、annotationsは邪魔になりがち
- **原則: mockup-displayではannotationsを使わない。画像だけで十分**
- ダッシュボード画像やスライド画像はNano Banana Proで情報込みで生成するのがベスト

### ⚠️ comic-dialogueのhighlight注意
- `highlight`は黄色いテロップ風のバナーを表示する機能
- 会話劇の内容を邪魔することがあるため、**原則使わない**

---

## サンプル video-script.json（10シーン構成）

参照: `~/.claude/skills/dx-service-planner/samples/dx-service-sample.json`

実際の完成例: `~/remotion-training-video/agent-output/video-20260211-dx-service-d/video-script.json`
- 10シーン、約4分05秒、7352フレーム
- mockup-display x4、comic-dialogue x2、title-motion x1、chapter-list x1、logo-burst x1、cta x1
- BGM: `hibi-to-izumi`（ループ再生、ボリューム0.08）
- 全テロップ＝台本（dialogue.json）＝音声が完全一致
- mockup-displayはannotationsなし（画像だけで十分）
- comic-dialogueはhighlightなし
