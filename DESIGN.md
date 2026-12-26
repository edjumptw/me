# 設計規範

改這個網站之前先讀這份說明。個人頁（`/me/`）和 Grok Bot 教學站（`/me/grokbot/`）用同一套版面，改一邊時另一邊要跟著對齊。

## 網址

- `/me/`：個人頁（`index.html`）。
- `/me/grokbot/`：Grok Bot 教學站首頁，16 章在 `grokbot/part1`～`part4`。
- `/me/claude/`：Claude 教學（單頁，非官方），由章節頁版面延伸，同樣載入 `assets/bots.css`、`assets/bots.js`。
- `/me/muse/`：Muse 教學（單頁，非官方），版型跟 Claude 教學一樣，用 Muse 官方「m」標誌（藍色漸層）和照官方造型畫的吉祥物，重點色用 Muse 藍；不用 Grok Bot 的小 bot（2026-12-24 執董定）。首頁介紹某個工具的卡片，也一律用那個工具自己的圖案。教學步驟可以放 Muse 設定畫面的截圖（`muse/shot-*.jpg`，用 `figure.shot`），只截設定視窗，不截到對話內容和個人資料（2026-12-24）。手機用裁過的局部圖（`shot-*-m.jpg`，`picture` 切換），點圖開原圖放大（2026-12-26）。文字正本在 Notion。
- `/me/personal.html` 和 `/me/part1/…`～`/me/part4/…` 是舊網址，只留自動轉址頁，不要放內容。
- `/me/boss-ai/`：老闆 AI 工作坊課程頁（12/30 那一期已暫停；頁面不放日期、截止日、付款和退費說明，費用標「上一期（參考）」，按鈕都導到 LINE 社群等開課通知，2026-12-26）。版面保留賣課頁原本的樣子，只加共用導覽（class 用 `snav` 前綴）。舊網址 edjumptw.github.io/boss-ai/ 轉到這裡。
- `/me/wecom.html`：企業微信頁。
- `/me/wechat-oa.html`：微信公眾號頁（「陳執董跑陸了」QR Code）。

## 先守住的事

- 個人頁內容只增不刪：老闆 AI 入門（`#start`，各平台 AI 入門文導到這裡）、老闆 AI 顧問服務（`#consult`）、課程與報名、訂閱群、核心內容、收聽平台、關於我、我可以怎麼幫你、聯繫方式、中英切換都要留著。
- 繁體中文、台灣用語。不加 emoji，不用極限詞。
- 不載入網頁字型，用系統字。
- 不搬參考站（bot.fmcat.top）的文字和圖片。

## 共用元素

- 背景：白底淡點點格紋，`#fff radial-gradient(#dedee34d .7px, transparent .7px) 0 0/18px 18px`。
- 導覽列：固定在上方的白色圓角膠囊（圓角 14px、1px `#e8e8eb` 邊框）。兩站內容一樣：左邊「陳執董」回 `/me/`，中間「Grok Bot 教學」「Claude 教學」「Muse 教學」「12/30 工作坊」「關於我」，右邊黑色「加入 LINE 社群」。目前所在的那一項加 `aria-current`。手機版導覽項目換到第二列，只排一行不換行（放不下可左右滑），每個項目可按高度 42px；手機上不顯示「關於我」（左邊「陳執董」就是回個人頁）和「Grok Bot 官網 ↗」（`a.m-hide`、`a[target=_blank]`）；過期被隱藏的項目要保持隱藏（`a[hidden]{display:none!important}`）（2026-12-26）。
- 有期限的連結（例如 12/30 工作坊）加 `data-until="…+08:00"`，頁面上的小腳本過期自動隱藏。樣式要有 `[data-until][hidden]{display:none!important}`，不然 `.btn` 會蓋掉隱藏（2026-12-24 修）。
- 按鈕：黑底白字膠囊為主要，白底灰框為次要，高度至少 46px。
- 卡片：粉彩底、圓角 18–20px。藍 `#eaf2ff`、橙 `#fff0e3`、綠 `#e6f8ef`、紫 `#eeeafd`。
- 清單：白底、1px `#e7e7ec` 邊框、圓角 20px，每列之間細線分隔，右側灰色箭頭。
- 橫幅：灰底 `#f3f3f3`、圓角 20px（教學站社群橫幅、個人頁「我可以怎麼幫你」）。
- 字：`system-ui, -apple-system, "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif`。h1 `clamp(40px, 6vw, 64px)` 800；h2 26px（手機 23px）；h3 17px 750；內文 15–16px，次要文字 `#5d5d65`。
- 內文欄最寬 1100px，左右各留 24px（手機 20px）。

## 小 bot

- 形狀：方塊、水滴、三角、雲、六角、膠囊，加上兩隻白色斜眼睛（`.crit` > `.body.shape` + `.eyes`）。
- 會上下浮動、會眨眼，眼睛跟著滑鼠轉。`prefers-reduced-motion: reduce` 時不浮動、不眨眼，只保留眼睛跟隨。
- 首屏：教學站中間是黑色圓球，個人頁中間是插畫頭像，周圍各 6 隻彩色小 bot。
- 卡片上的小圖示用同一套（`.crit.mini`），顏色和形狀跟卡片底色搭配。
- 全站沒有「沒眼睛的色塊」：導覽列「陳執董」前是黑色小 bot（`.brand-bot`），章節頁篇別標籤前是該篇顏色的小 bot（第一篇藍方塊、第二篇橘雲、第三篇綠六角、第四篇紫三角）。
- 共用檔：`assets/bots.css`、`assets/bots.js`（章節頁和課程頁用）。教學站首頁、個人頁自帶同一套程式，不要重複載入 `bots.js`。

## 分享預覽

- 每頁都有 canonical、og、twitter card。教學站共用 `grokbot/og-share.png`（1200×630），個人頁用頭像。
- 新增頁面時一併加進 `sitemap.xml`。

## 導覽列項目

- 陳執董（/me/）、Grok Bot 教學（/me/grokbot/）、12/30 工作坊（/me/boss-ai/，2026-12-27 後自動隱藏）、關於我（/me/）、Grok Bot 官網 ↗（https://x.ai/bot，另開分頁）、加入 LINE 社群按鈕。
- 不要再連到舊的 edjumptw.github.io/grok-bot-guide/。

- 個人頁首屏頭像：周圍 8 隻原創 Bot（花、三角、拱門、膠囊、星星、圓角方塊、蛋、對話框，純 SVG，飽和單色＋白眼睛）加 Clawd，沿橢圓慢慢繞（純 CSS，`.bots` > `.gb` > `.gx`/`.gy`，一圈 64 秒），各自上下晃、會眨眼、眼睛看滑鼠。`prefers-reduced-motion: reduce` 時停在原位、不晃不眨，只保留眼睛跟隨。不照搬 Grok Bot 官方吉祥物的造型。
- `assets/clawd.js` 管 Clawd 的眨眼和看滑鼠；Claude 教學頁也要載入它。
