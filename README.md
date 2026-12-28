# BentoLog｜台鐵便當物價追蹤

以臺中經典排骨便當為主題的物價紀錄網站。前端使用 HTML、CSS 與 JavaScript，後端使用 Express.js，資料庫使用 Node.js 內建的 SQLite。

## 執行方式（Windows / macOS）

1. 安裝 Node.js 24 LTS：https://nodejs.org/en/download
2. 解壓縮專案、用 VS Code 開啟整個 bentolog 資料夾。
3. 選擇「終端機 → 新增終端機」，輸入：

```bash
node -v
npm ci
npm start
```

4. 終端機顯示啟動訊息後，使用瀏覽器開啟 http://localhost:3000 。
5. 停止伺服器時，在終端機按 Ctrl+C。要重新開啟只須再執行 npm start。

若 PowerShell 阻擋 npm.ps1，可改用 VS Code 終端機中的 Command Prompt（命令提示字元），或將 npm 指令改成 npm.cmd ci 與 npm.cmd start。

## 功能

- 新增日期、商品名稱、價格，儲存後重新整理仍可查詢。
- 使用商品名稱關鍵字搜尋；顯示筆數、最高價、最低價。
- 刪除錯誤紀錄。
- 將測試資料從真實價格紀錄分開。
- 初始值：在 2026-12-28 查詢臺鐵官方網站的臺中經典排骨便當，100 元。這是觀察值，不是價格開始生效的日期。
- 資料庫 prices.db 第一次啟動自動建立，不需額外安裝 SQLite。除初始觀察外不預設虛構歷史價格。

## 專案結構

- server.js：Express Web API 與靜態網頁服務
- database.js：開啟 SQLite、建表及建立初始資料
- public/index.html：網頁結構
- public/style.css：頁面樣式
- public/app.js：表單、fetch、搜尋、表格
- server.test.js：自動化後端驗證
- package.json / package-lock.json：套件與指令
- .gitignore：忽略依賴資料夾及本機資料庫

## 測試

在同一資料夾執行 npm test。測試使用記憶體 SQLite，不會改動本機資料庫。

## 資料來源

國營臺灣鐵路股份有限公司－經典排骨便當（臺中）
https://www.railway.gov.tw/tra-tip-web/tip/tip004/tip421/dishes/1465

## 注意

本作業是本機用的商品價格紀錄工具。輸入的使用者資料未經網站自動驗證。最低、最高價格只是查詢結果統計，並非官方 CPI 或整體通膨率。本機伺服器只綁定 127.0.0.1，沒有做多人登入或正式部署。
