# 行動打卡與里程 App 系統架構

## 一、目前進度與技術選型

### 1. 目前進度
- **目前為原型（Prototype）階段**：使用純前端 HTML、CSS、JavaScript，搭配 `localStorage` 進行本地資料模擬（使用者登入、打卡紀錄等）。
- **已完成功能**：
  - 使用者註冊與登入（前端模擬驗證與狀態保存）。
  - 打卡功能（結合瀏覽器 Geolocation 取得經緯度並記錄至 `localStorage`）。
  - 里程/地圖檢視（整合 Leaflet.js 與 OpenStreetMap 圖磚顯示地圖與目前位置）。
  - 即時路徑追蹤與里程計算模組（`tracker.js`、`tracking.js`）。

### 2. 技術選型
- **前端核心**：HTML5, CSS3, Vanilla JavaScript (ES6+)
- **地圖與定位**：Leaflet.js (v1.9.4)、OpenStreetMap 圖磚、HTML5 Geolocation API
- **後端與資料庫（預計導入）**：Firebase (Authentication + Firestore)
- **開發環境**：Visual Studio Code + Local Web Server (Python `http.server` 或 VS Code Live Server)

---

## 二、整體架構圖與目錄結構

### 1. 目錄結構
```text
C:\Users\2025120101\attendance-app\
├── index.html        # 單頁應用程式進入點與 CDN 引用
├── style.css         # 全域樣式與手機直式佈局
├── app.js            # 主應用程式邏輯（畫面切換、Auth、打卡、分頁控制）
├── mileageview.js    # 里程分頁檢視模組（整合地圖與追蹤介面）
├── mileage.js        # 舊版里程模組（保留備用）
├── tracker.js        # 核心追蹤演算法（計算距離、記錄座標點）
├── tracking.js       # 背景/實時追蹤控制輔助
└── docs\
    └── ARCHITECTURE.md # 本架構文件
```

### 2. 系統架構圖
```text
[ Browser / Mobile Device ]
       │
       ├─ HTML5 Geolocation API (取得 GPS 經緯度)
       ├─ Leaflet.js / OpenStreetMap (渲染地圖與座標標記)
       │
       ▼
 [ index.html + app.js (SPA Router / Controller) ]
       │
       ├─ 1. Auth 模組 (未來串接 Firebase Auth)
       ├─ 2. 打卡模組 (紀錄時間與經緯度)
       └─ 3. 里程追蹤模組
             ├─ mileageview.js (UI 介面層)
             ├─ tracker.js (計算邏輯層：Haversine 距離公式)
             └─ 資料儲存：LocalStorage (目前) ➔ Firebase Firestore (未來)
```

---

## 三、各檔案職責與對外介面

1. **`index.html`**
   - **職責**：頁面骨架、引入 Leaflet CSS/JS 與所有 JavaScript 模組。
   - **外部相依**：Leaflet 1.9.4 CDN。

2. **`style.css`**
   - **職責**：提供 RWD 手機直式優先的排版、表單卡片樣式、底部導覽列（Tab bar）。

3. **`app.js`**
   - **職責**：SPA 狀態控制器。管理登入/註冊畫面 (`renderAuth`) 與主畫面 (`renderMain`)。
   - **對外行為**：維護 `currentUser`、處理打卡邏輯並存入 `localStorage`，切換「打卡」與「里程」分頁。

4. **`mileageview.js`**
   - **職責**：里程分頁的 UI 畫面組合。
   - **對外介面**：`window.renderMileageView(container)`。建立地圖容器、控制按鈕與即時里程顯示，並綁定 `tracker.js`。

5. **`tracker.js`**
   - **職責**：定位追蹤核心。利用 `navigator.geolocation.watchPosition` 監聽移動，利用 Haversine 公式計算累計距離（公尺）。
   - **對外介面**：`window.createTracker(callback)`。回傳物件包含 `.start()`、`.stop()`、`.reset()`。

6. **`tracking.js`**
   - **職責**：追蹤輔助功能與狀態封裝。

---

## 四、資料模型與未來 Firebase 規劃

### 1. 使用者資料 (Firestore: `users`)
```json
{
  "uid": "string",
  "username": "string",
  "createdAt": "Timestamp"
}
```

### 2. 打卡紀錄 (Firestore: `punch_records`)
```json
{
  "id": "string",
  "userId": "string",
  "username": "string",
  "timestamp": "Timestamp",
  "latitude": "number",
  "longitude": "number"
}
```

### 3. 里程/行程紀錄 (Firestore: `mileage_logs`)
```json
{
  "id": "string",
  "userId": "string",
  "startTime": "Timestamp",
  "endTime": "Timestamp",
  "totalMeters": "number",
  "routePoints": [
    { "lat": "number", "lng": "number", "time": "Timestamp" }
  ]
}
```

---

## 五、開發與測試注意事項

1. **手機背景定位限制**：
   - 手機瀏覽器（如 Safari / Chrome）在畫面鎖定或切換至背景時，會限制或暫停 `watchPosition`。
   - **建議**：儘早使用實機進行測試（開始追蹤 ➔ 鎖定螢幕走動 ➔ 檢視里程是否正常累計）。若無法滿足需求，後續須評估轉為 PWA 或原生 App 框架（如 Capacitor / Cordova）。
2. **VS Code 開發建議**：
   - 使用 VS Code 開啟 `C:\Users\2025120101\attendance-app` 資料夾。
   - 推薦安裝 **Live Server** 擴充功能，點擊右下角 "Go Live" 即可即時預覽。
