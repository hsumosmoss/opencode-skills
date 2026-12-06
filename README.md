# OpenCode Skills

一套專為 [OpenCode](https://opencode.ai) 設計的 Skills 擴充套件包，提供文件處理、設計、簡報、影片製作、開發工具等多領域的 AI 輔助工作流程。

**跨平台支援**：🍎 macOS (Apple Silicon) 已驗證 ｜ 🪟 Windows 已驗證

---

## 快速開始

### 安裝系統級工具
<details>
<summary><b>🍎 macOS（Apple Silicon）</b></summary>

```bash
# Homebrew（套件管理）
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# 核心工具
brew install ffmpeg node python@3.13 uv
uv python install 3.13

# Python 套件
pip3 install edge-tts openpyxl pandas python-pptx pillow pyyaml \
             pypdf pdfplumber reportlab defusedxml \
             playwright anthropic mcp \
             numpy scipy soundfile
pip3 install "markitdown[pptx]"

# Node.js 套件
npm install -g playwright pptxgenjs sharp puppeteer
npm install -g react react-dom react-icons
npx playwright install chromium
```
</details>

<details>
<summary><b>🪟 Windows</b></summary>

```powershell
# 核心工具
winget install "FFmpeg (Essentials Build)"
winget install Python.Python.3.13
winget install OpenJS.NodeJS.LTS

# Python 套件
pip install edge-tts openpyxl pandas python-pptx pillow pyyaml `
           pypdf pdfplumber reportlab defusedxml `
           playwright anthropic mcp numpy scipy soundfile
pip install "markitdown[pptx]"

# Node.js 套件
npm install -g playwright pptxgenjs sharp puppeteer
npm install -g react react-dom react-icons
npx playwright install chromium

# 選擇性（字體）
Invoke-WebRequest https://github.com/ButTaiwan/genseki-font/raw/master/TW/GenSekiGothic2TW-H.otf
```
</details>

### 部署 Skills
```bash
cp -r .opencode/skills/ ~/.config/opencode/skills/
```

### 設定 OpenCode
在 `opencode.jsonc` 中加入：
```jsonc
{
  "permission": {
    "skill": { "*": "allow" }
  }
}
```

重啟後執行 `opencode debug skill` 確認載入。

### 設定 YuE2 Studio MCP（選配，供 `yue2-music-gen` 使用）

本 repo 已附 MCP 橋接腳本 [`server.cjs`](.opencode/mcp/yue2-studio/server.cjs)。

**Step 1：確認 YuE2 Studio 執行中**

打開 YuE2 Studio，確認主視窗正常顯示（預設 HTTP 監聽 `127.0.0.1:8791`）。

**Step 2：複製 MCP 腳本**

```powershell
# Windows
Copy-Item -Recurse .opencode\mcp\yue2-studio $env:USERPROFILE\.config\opencode\mcp\yue2-studio

# macOS / Linux
cp -r .opencode/mcp/yue2-studio ~/.config/opencode/mcp/yue2-studio
```

**Step 3：在 `opencode.jsonc` 的 `mcp.servers` 中加入**

```jsonc
{
  "mcp": {
    "servers": {
      "yue2-studio": {
        "type": "local",
        "command": [
          "node",
          "<你的路徑>/.config/opencode/mcp/yue2-studio/server.cjs"
        ],
        "protocol": "legacy",
        "timeout": {
          "catalog": 45000,
          "startup": 45000,
          "execution": 120000
        }
      }
    }
  }
}
```

> `<你的路徑>` 替換成你的家目錄（macOS/Linux：`~`；Windows：`%USERPROFILE%`）。
> 如果已安裝獨立 Node.js，直接用 `node` 即可；否則把 `node` 換成本機 `node.exe` 完整路徑。

**Step 4：驗證**

重啟 OpenCode 後執行：
```
opencode debug mcp
```
看到 `yue2-studio` 且工具數量 > 0 即成功。

---

## 所有 43 個 Skills 與依賴總表

### 🎬 影片製作

| Skill | 平台 | 用途 | 必要依賴 |
|-------|------|------|---------|
| `short-video-maker` | 🍎🪟 | 活動紀錄 / 教學 / 社群科普影片 | ffmpeg, edge-tts, Playwright, Node.js |
| `knowledge-video-factory` | 🍎🪟🐧 | 自動化 4K 影片播客（Remotion）[^kvf] | ffmpeg, edge-tts, Node.js, yarn, Remotion |
| `short-video-teardown` | 🍎🪟 | 短影音爆款拆解（競品分析→腳本+分鏡） | uv, yt-dlp, ffmpeg；選配 GEMINI_API_KEY、faster-whisper |
| `video-script-maker` | 🍎🪟 | 影片腳本前製（大綱→審校→封標檢查） | 無（純流程）|
| `code-animation-director` | 🍎🪟 | 程式碼動畫導演（藝術風格/解說動畫） | uv, ffmpeg, Playwright Chromium |
| `explainer-video-maker` | 🍎🪟🐧 | 原理解說動畫一條龍（研究→旁白→分格動畫→審查→MP4；收編 claude-motion-explainer） | Node 22+, ffmpeg, Python+Pillow+fonttools, Git Bash, edge-tts 或 xu-yaowen-tts（VoxCPM2）, HyperFrames CLI |
| `ink-wash-short-film` | 🍎🪟 | 獨立完整水墨成語／故事短片（分鏡→旁白→時間軸→紙墨渲染→stills 審查→MP4） | Python 3.10+, numpy, scipy, Pillow, soundfile, ffmpeg, 標楷體；旁白用 VoxCPM2/xu-yaowen-tts |
| `ink-wash-explainer` | 🍎🪟 | 把水墨風加進現有解說影片（L1 覆蓋／L2 插卡／L3 重繪） | Python 3, numpy, scipy, Pillow, ffmpeg；HyperFrames 專案另需 Node 22+ |
| `animation-design-rules` | 🍎🪟🐧 | 動畫品味規則（緩動/節奏/停留/繁中排版/三色，附具體數字） | 無（純規則）|
| `animation-review-loop` | 🍎🪟🐧 | 動畫審查循環（contact sheet 逐格對照檢查表） | Python+Pillow, ffmpeg |
| `motion-prompt` | 🍎🪟🐧 | 動作圖鑑（144 個動作/運鏡/轉場/UI/網頁/光線，含中文索引與速查表） | Node.js 18+；`pick` 需瀏覽器 |

[^kvf]: Windows 可用（依賴均已驗證：python3/ffmpeg/node/edge-tts），但上游僅聲明 macOS/Linux 支援——文件內 bash 片段需改寫為 pwsh 等效語法，指定字型 PingFang SC 為 macOS 專有（建議於 Windows 安裝 Noto Sans SC 取得最佳效果）。

### 📄 文件處理

| Skill | 平台 | 用途 | 必要依賴 |
|-------|------|------|---------|
| `docx` | 🍎🪟🐧 | Word 文件建立/編輯/分析 | pandoc, LibreOffice, poppler, npm docx, defusedxml |
| `pdf` | 🍎🪟🐧 | PDF 處理（讀/寫/合併/OCR） | pypdf, pdfplumber, reportlab, poppler, qpdf, pytesseract |
| `pptx` | 🍎🪟🐧 | PowerPoint 簡報建立/編輯 | pptxgenjs, playwright, sharp, markitdown, LibreOffice |
| `xlsx` | 🍎🪟🐧 | Excel 試算表處理 | openpyxl, pandas, LibreOffice（公式重算）|

### 🎨 設計與前端

| Skill | 平台 | 用途 | 必要依賴 |
|-------|------|------|---------|
| `canvas-design` | 🍎🪟 | PNG/PDF 設計圖產出 | 無（系統字體） |
| `generative-art-animation` | 🍎🪟 | p5.js 生成式藝術 | 無（CDN p5.js） |
| `frontend-design` | 🍎🪟 | Web 前端設計指南 | 無（CDN 資源） |
| `web-design-engineer` | 🍎🪟 | HTML/CSS/JS/React 頁面 | 無（CDN 資源） |
| `brand-guidelines` | 🍎🪟 | 品牌色/字型規範 | 無（純文件）|
| `theme-factory` | 🍎🪟 | 主題配色套用 | 無（純參考）|
| `html-motion-design` | 🍎🪟 | HTML 高保真原型/動畫 | Playwright, ffmpeg, yt-dlp, sharp |
| `web-artifacts-builder` | 🍎🪟 | React+Tailwind 複雜 artifact | Node.js, npm |
| `font-prompt-picker` | 🔤 | AI 生圖字體風格提示詞庫（161 種，挑風格→套模板→輸出提示詞） | 無（純資料庫）|
| `svg-asset-picker` | 🎨 | SVG 圖示庫挑選（7,399 個三套 MIT/ISC 庫 + 自繪 pattern，庫缺則現畫） | 無（純素材庫）|

### 📊 簡報與教學

| Skill | 平台 | 用途 | 必要依賴 |
|-------|------|------|---------|
| `presentation-architect` | 🍎🪟 | 簡報架構企劃（雙模式） | Python 3 |
| `interactive-html-slides` | 🍎🪟 | HTML 互動簡報 | Python 3 |
| `image-first-slides` | 🍎🪟 | 全圖片 PPTX 簡報 | python-pptx, Pillow, PyYAML |
| `teaching-slide-optimizer` | 🍎🪟 | SOIL 教學 PPTX | python-pptx |
| `course-page-generator` | 🍎🪟 | 課程頁面 + OG 縮圖 | Node.js, Puppeteer |
| `course-handout-generator` | 🍎🪟 | 教學講義 Markdown→HTML 建置管線 | Node.js, js-yaml |

### 🔧 開發工具

| Skill | 平台 | 用途 | 必要依賴 |
|-------|------|------|---------|
| `mcp-builder` | 🍎🪟 | MCP Server 建構指南 | Python (anthropic, mcp) 或 TypeScript |
| `webapp-testing` | 🍎🪟 | Playwright 本機 Web 測試 | Playwright (pip) |
| `skill-creator` | 🍎🪟 | 建立自訂 Skill | Python 3 |
| `github-setup` | 🍎🪟 | Git/GitHub 連線設定 | git, gh CLI（選擇性）|

### 💬 多媒體與溝通

| Skill | 平台 | 用途 | 必要依賴 |
|-------|------|------|---------|
| `chat-gif-animator` | 🍎🪟 | Slack 最佳化 GIF 動圖 | pillow, imageio, numpy |
| `soundtrack-mixer` | 🍎🪟 | 配樂搜尋（Openverse）與 ffmpeg 混音 | ffmpeg, Python 3 |
| `hum-to-score` | 🍎🪟 | 哼唱轉 MIDI/簡譜，雙向往返修改 | Python 3, fluidsynth（選配）|
| `internal-comms` | 🍎🪟 | 內部通訊文件模板 | 無（純模板）|

### 🎵 語音與音樂

| Skill | 平台 | 用途 | 必要依賴 |
|-------|------|------|---------|
| `xu-yaowen-tts` | 🪟🍎 | 許耀文語音克隆 TTS（VoxCPM2） | NVIDIA GPU / Apple Silicon MPS, Python 3.10–3.12, voxcpm |
| `yue2-music-gen` | 🪟 | 透過 YuE2 Studio MCP 生成有聲歌曲或純音樂 | YuE2 Studio MCP（`http://127.0.0.1:8791/mcp`）、本機 GPU |

### 📝 其他

| Skill | 平台 | 用途 | 必要依賴 |
|-------|------|------|---------|
| `doc-coauthoring` | 🍎🪟 | 結構化文件協作流程 | 無（純流程）|
| `my-skill` | 🍎🪟 | Skill 開發範本 | 無（範本）|

---

## 平台圖例

| 圖示 | 平台 | 安裝命令 |
|------|------|---------|
| 🍎 | macOS (Apple Silicon) | `brew install <套件>` |
| 🪟 | Windows | `winget install <套件>` |
| 🐧 | Linux | `apt-get install <套件>` |

> 標示 🪟🍎 表示跨平台支援（Windows + macOS）。

---

## 影片製作速查

| 需求 | 建議 Skill | 入口 |
|------|-----------|------|
| 實拍／錄影、活動紀錄、教學、社群短片 | `short-video-maker` | 下方最小流程 |
| 水墨成語／故事短片（旁白＋字幕＋紙墨畫面） | `ink-wash-short-film` | [SKILL.md](.opencode/skills/ink-wash-short-film/SKILL.md) |
| 現有解說影片／簡報／HyperFrames 加水墨 | `ink-wash-explainer` | [SKILL.md](.opencode/skills/ink-wash-explainer/SKILL.md) |
| 原理解說動畫（研究→旁白→分格→MP4） | `explainer-video-maker` | [SKILL.md](.opencode/skills/explainer-video-maker/SKILL.md) |
| 程式碼／藝術風格動畫 | `code-animation-director` | [SKILL.md](.opencode/skills/code-animation-director/SKILL.md) |
| 短影音拆解→腳本 | `short-video-teardown` | [SKILL.md](.opencode/skills/short-video-teardown/SKILL.md) |
| 只有腳本前製 | `video-script-maker` | [SKILL.md](.opencode/skills/video-script-maker/SKILL.md) |

### short-video-maker 最小流程

```bash
# 1. 產生旁白（edge-tts 男聲）
python3 scripts/generate_narration.py

# 2. 啟動本地伺服器（錄影用）
python3 -m http.server 8080

# 3. Playwright 錄影
node record.cjs

# 4. Mux 合成
ffmpeg -y -ss 3 -i renders/*.webm -i master_audio.mp3 \
  -map 0:v:0 -map 1:a:0 \
  -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest \
  -movflags +faststart final.mp4
```

> ⚠️ 踩坑紀錄見 [short-video-maker/GOTCHAS.md](.opencode/skills/short-video-maker/GOTCHAS.md)

### 水墨短片最小流程

```powershell
# 1. 從模板建立專案
Copy-Item -Recurse .opencode/skills/ink-wash-short-film/assets/project-template my-film
cd my-film/scripts

# 2. 安裝相依
python -m pip install -r requirements.txt

# 3. 先出 stills 挑畫面
python build.py stills s1 s2 s3

# 4. 出 draft，確認時間軸與字幕
python build.py draft

# 5. 定稿
python build.py final
```

旁白放在 `scripts/tts/<scene>_<index>.wav`，`build.py` 的 `HERE` 是 `scripts/`，不是專案根。TTS 與字幕分離、只重生單句、尾端留白等規則見 [`ink-wash-short-film`](.opencode/skills/ink-wash-short-film/SKILL.md)。

### 現有影片加水墨（L1 紙墨覆蓋）

```powershell
$skill = "$env:USERPROFILE\.config\opencode\skills\ink-wash-explainer"
python "$skill\scripts\make_ink_overlay.py" --width 1920 --height 1080 --seed 7 --out-dir assets/ink-overlay

ffmpeg -y -i input.mp4 -loop 1 -i assets/ink-overlay/ink_edge.png -loop 1 -i assets/ink-overlay/paper_grain.png `
  -filter_complex "[0:v]eq=contrast=0.97:saturation=0.90:brightness=0.01[base];[1:v]format=rgba,colorchannelmixer=aa=0.45[ink];[2:v]format=rgba,colorchannelmixer=aa=0.38[paper];[base][ink]overlay=0:0:format=auto:shortest=1[v1];[v1][paper]overlay=0:0:format=auto:shortest=1,format=yuv420p[v]" `
  -map "[v]" -map 0:a? -c:v libx264 -crf 18 -preset slow -c:a copy -movflags +faststart output_ink.mp4
```

opacity 先從 0.35–0.45 開始；完整 alpha、ProRes 4444、WebM 與字幕注意事項見 [`ffmpeg-ink.md`](.opencode/skills/ink-wash-explainer/references/ffmpeg-ink.md)。

---

## 套件安裝指令

> Repo 目前沒有獨立的 `install.ps1`／`install.sh`；以下是可手動複製貼上的安裝指令。若只使用特定 Skill，也可以只裝該 Skill 的 `requirements.txt`。

### 🍎 macOS
```bash
# 安裝常用套件（約 5 分鐘，視網路而定）
brew install ffmpeg node python@3.13 uv
pip3 install edge-tts openpyxl pandas python-pptx pillow pyyaml \
             pypdf pdfplumber reportlab defusedxml playwright \
             numpy scipy soundfile
npm install -g playwright pptxgenjs sharp puppeteer
npx playwright install chromium
```

### 🪟 Windows
```powershell
# 安裝常用套件（可依需求增減）
winget install "FFmpeg (Essentials Build)" Python.Python.3.13 OpenJS.NodeJS.LTS
pip install edge-tts openpyxl pandas python-pptx pillow pyyaml `
           pypdf pdfplumber reportlab defusedxml playwright `
           numpy scipy soundfile
npm install -g playwright pptxgenjs sharp puppeteer
npx playwright install chromium
```

> `numpy`／`scipy`／`soundfile` 是水墨短片與水墨 overlay 新增的相依。VoxCPM2 模型（約 4.7GB）與 HyperFrames CLI 不在上述安裝指令內，首次使用時再依對應 Skill 文件安裝。

---

## 建立自己的 Skill

```
my-skill/
├── SKILL.md
├── scripts/
├── references/
└── assets/
```

`SKILL.md` 格式：

```markdown
---
name: my-skill
description: 何時該用這個 Skill
compatibility: opencode
---

# Skill 名稱

給 AI 的指令...
```

詳見 [`SKILLS.md`](SKILLS.md) 完整說明。

---

## 範例專案

| 專案 | 說明 |
|---|---|
| [`kezhou-qiujian`](projects/kezhou-qiujian/) | 《刻舟求劍》52 秒水墨成語短片；`ink-wash-short-film` 的實戰案例，含 build.py、定稿 TTS、timeline 與成片 |

---

## 環境紀錄

| 環境 | 晶片 | 測試日期 | 測試項目 |
|------|------|---------|---------|
| macOS Sequoia 15.5 | Apple Silicon M4 | 2026-06-19 | short-video-maker 完整流程（edge-tts 旁白 + Playwright 錄影 + ffmpeg 合成）|
| Windows | x86_64 | 2025 | short-video-maker 原始開發環境 |

---

## 來源

這些 Skills 最初源自 Antigravity Editor，經改寫以相容 OpenCode 格式。
