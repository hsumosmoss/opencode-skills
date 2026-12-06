# Lyrics & Style Reference

## Lyrics Section Tags

英文 tag，每行一個，section 間空行：

| Tag | 用途 |
|-----|------|
| `[Intro]` | 前奏（可純器樂）|
| `[Verse 1]` `[Verse 2]` | 主歌 |
| `[Pre-Chorus]` | 預副歌 |
| `[Chorus]` | 副歌（可重複）|
| `[Bridge]` | 橋段 |
| `[Instrumental Break]` | 器樂間奏 |
| `[Outro]` | 尾奏 |

### 格式範例

```
[Verse 1]
午後的風吹過窗邊
把你的笑留在今天
沿著陽光慢慢向前
平凡日子也很耀眼

[Chorus]
讓我們把心願唱成歌
每個音符都有你的溫熱
就算明天還有曲折
此刻有你就值得
```

### 字數規則

- 約 2-3 個唱字/秒
- 60 秒 → 120-180 字
- 30 秒 → 60-90 字
- 每行 4-8 字（中文），相鄰行字數接近（避免某行被唱得太快）
- 每節 4-8 行
- 不要放舞台指示、樂器名、tempo、發音標記

### 純音樂 lyrics

- 留空 `""`（最簡單）
- 或只寫 tag 不寫歌詞：`[Intro]\n[Verse]\n[Chorus]`
- 配 `adapters: [{id:"yue2-instrumental"}]`

## Style 欄位撰寫

英文一句話，依序：

```
[語言] [流派] [人聲特徵/器樂] [情緒/氛圍] [BPM] [製作風格] [長度]
```

### 範例

有聲：
```
Warm and light Mandarin pop, gentle and upbeat acoustic guitar, 100 BPM, soft clear natural female vocal, bright and cozy mood, simple catchy melody, clean production, about 60 seconds
```

純音樂：
```
A light and cheerful instrumental piece, upbeat and playful, with acoustic guitar, ukulele, light percussion and a bouncy melody, 120 BPM, bright and happy mood, simple and catchy, no vocals, about 30 seconds long
```

### 常見曲風關鍵字

| 曲風 | style 關鍵字 |
|------|-------------|
| 木吉他流行 | `acoustic guitar pop, fingerpicked, warm` |
| R&B | `R&B, smooth, deep bass, electric piano` |
| 搖滾 | `rock, electric guitar, driving drums, energetic` |
| Lo-fi | `lo-fi hip hop, mellow, tape warmth, soft drums` |
| 電子 | `electronic, synth, four-on-the-floor, club` |
| 古典 | `classical, piano, strings, orchestral` |
| 爵士 | `jazz, piano, upright bass, brushed drums` |
| 民謠 | `folk, acoustic, storytelling, warm` |
| 嘻哈 | `hip hop, boom-bap, deep sub bass, rapped` |

### BPM 參考

| 情緒 | BPM |
|------|-----|
| 慢歌 / ballad | 60-80 |
| 中速 pop | 90-110 |
| 輕快 | 110-130 |
| 快歌 / dance | 130-150 |

## song_create 完整參數

| 參數 | 型別 | 說明 |
|------|------|------|
| `style` | string | 英文一句話描述（必填）|
| `lyrics` | string | 歌詞（英文 tag + 目標語言文字），純音樂留 `""` |
| `title` | string | 歌名 |
| `duration_seconds` | number | 目標長度（秒）|
| `output_format` | string | `"mp3"` / `"flac"` / `"wav32"` |
| `mp3_bitrate` | number | MP3 碼率，256 為高品質 |
| `adapters` | array | LoRA adapter，純音樂 `[{id:"yue2-instrumental"}]` |
| `seed` | number | 隨機種子，同 seed 重跑結果相同 |
| `lm_seed` | number | LM 種子（一般不用管）|
| `abc` | string | ABC 記譜（進階，一般不用）|
| `cot` | string | `"full"` / `"off"`（composition mode）|

## song_defaults 預設值

```
engine: yue2-cpp (YuE2-3B-Q8_0.gguf)
sample_rate: 48000
context: 24576
steps: 32
output_format: mp3
mp3_bitrate: 128  (建議手動改 256)
duration: 360 (預設 6 分鐘，通常要縮短)
adapters: []
```
