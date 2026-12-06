---
name: yue2-music-gen
description: "🎵 YuE2 音樂生成 | 透過本機 YuE2 Studio MCP 生成有聲歌曲或純音樂。使用者給主題後，先補問細節（語言/長度/曲風/人聲/情緒/樂器）再生成。觸發情境：「生成一首歌」、「做一首純音樂」、「用 YuE2 做音樂」、「哼的歌變成 MP3」。"
---

# YuE2 Music Generator

透過本機 YuE2 Studio MCP（remote, `http://127.0.0.1:8791/mcp`）生成歌曲或純音樂。

## MCP 連線設定

若 `studio_status()` 回傳連線錯誤，代表 MCP 尚未設定。Repo 已附橋接腳本，設定步驟：

1. **確認 YuE2 Studio 執行中**，HTTP 監聽 `127.0.0.1:8791`
2. **複製腳本**到 OpenCode MCP 目錄：
   ```
   .opencode/mcp/yue2-studio/server.cjs  →  ~/.config/opencode/mcp/yue2-studio/
   ```
3. **在 `opencode.jsonc` 加入**：
   ```jsonc
   { "mcp": { "servers": { "yue2-studio": {
     "type": "local",
     "command": ["node", "<家目錄>/.config/opencode/mcp/yue2-studio/server.cjs"],
     "protocol": "legacy",
     "timeout": { "catalog": 45000, "startup": 45000, "execution": 120000 }
   } } } }
   ```
4. 重啟 OpenCode，執行 `opencode debug mcp` 確認工具載入

詳細說明見 [README](../../../README.md#設定-yue2-studio-mcp選配供-yue2-music-gen-使用)。

## 前置確認

每次開始前，先用 `studio_status` 確認：
1. `window_open: true` — Studio 執行中
2. `song_jobs` 為空 — 沒有正在跑的任務（避免重複提交）

> **注意**：`song_jobs_list` 和 `library_songs_list` 目前有 MCP structuredContent bug（回傳 array 但預期 record）。用 `studio_status` 的 `song_jobs` 欄位替代。

## 工作流程

### Step 1: 確認 Studio 狀態

```
studio_status()
```

- `window_open` 為 `false` → 告知使用者啟動 YuE2 Studio
- `song_jobs` 非空 → 告知使用者有任務在跑，等它完成或取消

### Step 2: 補問使用者（若主題不完整）

使用者給主題後，檢查是否缺少以下資訊，**一次問完**，不要逐條問：

| 項目 | 預設值（使用者未指定時） | 詢問時機 |
|------|--------------------------|----------|
| 有聲 / 純音樂 | 有聲 | 務必確認 |
| 語言 | 使用者用什麼語言就什麼語言 | 有聲時 |
| 長度 | 60 秒 | 有 |
| 曲風 / 流派 | 依主題猜測，告知使用者 | 有 |
| BPM | 依曲風猜測 | 有 |
| 人聲特徵 | 柔和自然（女聲）| 有聲時 |
| 情緒 / 氛圍 | 依主題猜測 | 有 |
| 主要樂器 | 依曲風猜測 | 有 |
| 輸出格式 | MP3 256kbps | 一般不用問 |
| 歌詞 | 使用者提供 or 代寫 | 有聲時 |

**提問範例**（一次問完，附預設值讓使用者可跳過）：

> 收到！要生成「＿＿」。幫確認幾件事：
> 1. **有聲還是純音樂？**（預設：有聲）
> 2. **語言**？（預設：繁體中文）
> 3. **長度**？（預設：60 秒）
> 4. **曲風**？我猜是「温暖輕快木吉他流行」，BPM 100，對嗎？
> 5. **人聲**？（預設：柔和自然女聲）
> 6. **情緒**？（預設：溫暖、明亮）
> 7. **歌詞**？你要自己寫還是幫我寫？
>
> 不特別指出的項目我就用預設值。

使用者回覆後，整理成 `song_create` 的參數。

### Step 3: 組裝 song_create 參數

```javascript
tools["yue2-studio"].song_create({
  style: "英文一句話：語言 + 流派 + 人聲 + 樂器 + 情緒 + BPM",
  lyrics: "[Verse 1]\n...歌詞...\n\n[Chorus]\n...歌詞...",  // 純音樂留 ""
  title: "歌名",
  duration_seconds: 60,
  output_format: "mp3",
  mp3_bitrate: 256,
  adapters: [{ id: "yue2-instrumental" }]  // 純音樂才有，有聲時省略
})
```

#### style 欄位規則

- **英文**，一句話，包含：語言 → 流派 → 人聲（有聲時）→ 樂器 → 情緒 → BPM
- 範例：`"Warm and light Mandarin pop, gentle and upbeat acoustic guitar, 100 BPM, soft clear natural female vocal, bright and cozy mood, simple catchy melody, clean production, about 60 seconds"`
- 純音樂：把 "female vocal" 換成 `"no vocals, instrumental"`
- 不要寫太長，YuE2 對精簡的 style 最友善

#### lyrics 欄位規則

- **有聲**：英文 section tag（`[Verse 1]` `[Chorus]` 等）+ 目標語言歌詞文字
- **純音樂**：留空字串 `""`，或只寫 section tag（如 `[Intro]\n[Verse]\n[Chorus]`）
- 每行 4-8 個字（中文），相鄰行字數接近
- 每節 4-8 行
- 約 2-3 個字/秒 → 60 秒 ≈ 120-180 個字
- 可用 tag：`[Intro]` `[Verse 1]` `[Verse 2]` `[Pre-Chorus]` `[Chorus]` `[Bridge]` `[Instrumental Break]` `[Outro]`
- 歌詞裡不要放舞台指示、樂器名、tempo 等

#### 純音樂 vs 有聲

| | 有聲 | 純音樂 |
|---|---|---|
| `lyrics` | 填歌詞 | `""` 或只寫 tag |
| `adapters` | 省略或 `[]` | `[{id:"yue2-instrumental"}]` |
| `style` 人聲 | 描述人聲特徵 | `"no vocals, instrumental"` |
| `mp3_bitrate` | 256 | 256 |

### Step 4: 提交並等待

```javascript
// 提交（記住回傳的 id）
const job = await tools["yue2-studio"].song_create({ ... });
// job.id 就是工作 ID

// 等待完成（每次最多 ~55 秒）
const result = await tools["yue2-studio"].studio_wait({ job_id: job.id });
// done: true → 完成
// done: false → 再呼叫一次 studio_wait
```

- 60 秒的歌通常 1-3 分鐘完成
- 完成後 `result.state.songs[0].id` 是樂庫歌曲 ID

### Step 5: 取檔案位置

```javascript
const files = await tools["yue2-studio"].library_song_files({ song_id: result.state.songs[0].id });
// files.audio = MP3 路徑
// files.cover = 封面路徑
```

回報給使用者：歌名 + MP3 路徑 + 封面路徑。

### Step 6: 重複生成（可選）

使用者想再聽一版：
- 同一首歌用不同 seed 重跑：`song_create` 時傳不同 `seed`
- 改 style / lyrics 再跑

## MCP 使用守則

1. **經 Code Mode 呼叫**：用 `tools["yue2-studio"]` 而非手動 HTTP / PowerShell
2. **提交一次記 ID**：`song_create` 只提交一次，記住回傳的 `id`
3. **失敗先查再重試**：若請求失敗，先 `studio_status` 看 `song_jobs` 是否已有任務，避免重複提交
4. **不用 yue2call.ps1**：那個腳本已退役
5. **studio_wait 是主要等待方式**：每次 ~55 秒上限，`done:false` 就再呼叫

## 進階：其他可用 LoRA

`lora_list()` 可查所有可用 adapter。目前只裝了 `yue2-instrumental`。

常用可下載的：
- `yue2-instrumental-kto`：更嚴格純音樂（沒裝）
- `yue2-slider-female` / `yue2-slider-male`：強制單人聲
- 各種曲風 LoRA（J-pop、Dream Pop、Epic Trailer 等）

下載：`lora_install({ id: "..." })`，裝完再 `lora_list()` 確認。

## 授權

- YuE2 權重：CC BY-NC 4.0（個人非商用可）
- 程式碼：Apache 2.0
- 翻唱 / 生成另需看原曲授權
