# AGENTS.md — 方塊英雄・裂谷倍增 協作規則

本檔是 **所有 AI 代理（Claude、Codex，以及之後加入的 Gemini）與人工協作者共用的專案規則**。
開始任何工作前先讀完本檔。

> 範圍說明：本檔只定義「這個專案」的協作方式。各 AI 自己的呼叫與回應程序，由各 AI 自行撰寫並維護在
> Rick 的 `_ai-protocols`，不寫在這裡，也不由其他 AI 代寫。

## 1. 專案概要

回合制炮彈對戰遊戲：5 位原創方塊像素英雄（各有能力值與彈種）、可破壞的高山體、藏在山體縫隙中的倍增門。支援 1P vs AI 與 2P 同機對戰。

- 線上版：https://rick-34.github.io/block-hero-artillery/（GitHub Pages，從 `main` 分支自動部署）
- 擁有者與唯一合併者：Rick（GitHub `Rick-34`）

## 2. 不可違反的原則

1. **單一檔案、不需建置**：遊戲本體是 `index.html`，直接用瀏覽器開啟即可執行。不得引入框架、打包工具或建置步驟。
2. **不新增外部腳本**：除了 Google Fonts 字型以外，不得新增任何 CDN 或第三方網站的腳本、樣式、追蹤碼。
3. **原創內容**：美術、角色、音效、文字都必須原創。不得使用他人作品的角色、商標、圖片或受版權保護的素材。
4. **不放敏感資料**：不得提交密碼、金鑰、token、個人資料或任何公司內部資訊。commit 信箱一律使用 GitHub noreply 信箱。
5. **跨裝置可玩**：桌機、iPad（直向與橫向）都必須能完整操作。
6. **樣式**：`index.html` 開頭的 Tailwind CSS 是預先編譯好的內嵌區塊，不要手動修改；需要新樣式時，優先使用檔案內已出現過的 class，否則寫在自訂的 `<style>` 區塊。
7. **iPad 版面**：`body` 高度使用實際可見高度（CSS 變數 `--app-h`），不要改回 `100vh` 或 `h-screen`，否則 iPad Safari 的底部控制列會被擋住。
8. **物理與碰撞**：飛彈採子步碰撞（`MAX_SUBSTEP_DIST`）。調整彈速時不要拿掉子步，否則會穿牆；AI 模擬（`simulateShot`）的判定要和實際遊戲保持一致。

## 3. 工作流程

1. **任務來源**：以 GitHub Issue 為準（標籤 `ai-task`）。沒有 Issue 的改動不要做；發現新問題時開 Issue 提出，不要順手修改。
2. **認領**：開工前在 Issue 留言「認領：Claude」或「認領：Codex」，並加上對應標籤 `agent:claude`／`agent:codex`。已被認領的 Issue 不要重複開工。
3. **分支**：一律從最新的 `main` 開分支，命名為 `ai/<代理>/<Issue編號>-<簡短英文描述>`，例如 `ai/codex/12-ipad-layout`。**禁止直接推送到 `main`**，也不要 force push 別人的分支。
4. **改動範圍**：一個 PR 只處理一個 Issue。改動盡量小，不夾帶格式化、重新命名或無關重構。
5. **commit 訊息**：第一行用中文簡述改動；結尾加一行 `AI-Agent: claude` 或 `AI-Agent: codex`。
6. **自我驗證**：提交 PR 前必須執行 `npm test`（冒煙測試）並全部 PASS。PR 描述依模板填寫驗證證據，區分 VERIFIED／WARNING／UNKNOWN，不要把推測寫成 VERIFIED。
7. **開 PR**：使用 PR 模板，加上 `agent:<代理>` 標籤，並在描述寫 `Closes #<Issue編號>`。

## 4. 交叉審查

每個 PR 都必須由 **另一個** AI 審查，不能自己審自己。

| PR 提交者 | 審查者 | 觸發方式 |
|---|---|---|
| Claude | Codex | 在 PR 留言 `@codex review` |
| Codex | Claude | Rick 請 Claude 審查該 PR，Claude 以 PR 留言回覆 |

審查規則：

- 依 PR 模板底部的審查清單逐項檢查，結論寫 APPROVE 或 REQUEST CHANGES。
- 必須修正才能合併的問題標為 **BLOCKER**，其餘列為建議。
- 審查者不直接修改對方的分支，以留言提出修改建議。
- 兩個 AI 意見不同時，不要為了看起來一致而妥協；把雙方論點都寫清楚，加上 `needs-human` 標籤交給 Rick 決定。

## 5. 合併

- **只有 Rick 可以合併到 `main`**。AI 代理不得合併 PR，也不得修改分支保護或儲存庫設定。
- 合併條件：CI（`smoke`）通過，且另一個 AI 的審查沒有未解決的 BLOCKER。
- 兩個 PR 改到同一段程式時，後合併的一方要先 rebase 到最新的 `main`，再重新跑一次 `npm test`。

## 6. 測試

```bash
npm ci                                     # 第一次需要（依 package-lock.json 安裝）
npx playwright install --with-deps chromium
npm test                                   # 冒煙測試：桌機／iPad／手機四種尺寸
```

- `tests/smoke.mjs`：共用檢查。頁面在各尺寸下沒有 JavaScript 錯誤、有標題，並輸出截圖到 `test-results/`。
- `tests/game-checks.mjs`：本遊戲專屬檢查。底部「確認佈陣」「全員開火」按鈕必須在可見範圍內、可進入對戰，以及快轉一輪射擊不出錯。
- 修正 bug 時，請盡量把該 bug 的檢查補進 `tests/game-checks.mjs`，避免同樣的問題再發生。

## 7. 標籤

| 標籤 | 用途 |
|---|---|
| `ai-task` | 可以給 AI 做的任務 |
| `agent:claude`／`agent:codex`／`agent:gemini` | 誰認領或提交 |
| `needs-review` | 等待另一個 AI 審查 |
| `needs-human` | AI 之間有分歧或需要 Rick 決定 |
