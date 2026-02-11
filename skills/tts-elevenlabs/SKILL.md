---
name: tts-elevenlabs
description: ElevenLabs APIを使った日本語TTS音声生成。単一テキスト・バッチ処理対応。
---

# ElevenLabs TTS スキル

## 概要
ElevenLabs API v1 を使い、日本語テキストからMP3音声を生成する。
モデル: `eleven_multilingual_v2`（日本語対応）

## 環境設定
`.env` に以下を手動追記:
```
ELEVENLABS_API_KEY=your_api_key_here
```

## 音声設定
- `config/voices.json` でボイスIDを管理
- voice_settings: stability:0.5, similarity_boost:0.75, style:0.3, use_speaker_boost:true

## コマンド

### 単一テキスト生成
```bash
node ~/.claude/skills/tts-elevenlabs/scripts/generate.js \
  --text "テキスト" \
  --output output.mp3 \
  --voice narrator
```

### バッチ処理（dialogue.jsonから一括生成）
```bash
node ~/.claude/skills/tts-elevenlabs/scripts/batch-tts.js \
  --input work/dialogue.json \
  --output parts/
```

### 部分再生成
```bash
node ~/.claude/skills/tts-elevenlabs/scripts/batch-tts.js \
  --input work/dialogue.json \
  --output parts/ \
  --indices 5,12,25
```

## 注意
- COEIROINKのインストールは不要
- ElevenLabsのmultilingual_v2は英語発音が正確なため辞書登録不要
- 固有名詞の読み制御が必要な場合はテキストをカタカナに前処理
