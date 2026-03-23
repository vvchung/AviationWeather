# ☁️ 航空氣象觀測 AI 助教 (Aviation Weather AI Teaching Assistant)

> **慶祝空軍航空技術學院建校 90 週年特製版** —— 「專業領先、實務接軌、持續精進」

[![Flight Safety](https://img.shields.io/badge/Safety-First-blue.svg)](https://github.com/vvchung)
[![AI Powered](https://img.shields.io/badge/AI-Gemini-orange.svg)](https://ai.google.dev/)
[![AFIT 90th](https://img.shields.io/badge/AFIT-90th_Anniversary-red.svg)](https://www.afit.edu.tw/)

## ✈️ 掌握天候，精準研判：飛行安全的守護者

在航空領域，「氣象觀測員是飛行員的眼睛」。精準的雲狀研判不僅是氣象官的專業，更是確保每一架次起降安全的唯一基石。

為慶祝 **空軍航空技術學院 (AFIT) 建校 90 週年**，我們結合尖端人工智慧技術，打造了這款「航空氣象觀測 AI 助教」。這不只是一個工具，更是學員在實務接軌道路上的數位導師，旨在將傳統觀測經驗與現代 AI 深度學習完美結合，實踐「持續精進」的治校精神。

---

## 🌟 核心特色 (Key Features)

### 1. 🤖 專業 AI 氣象官當值 (AI-Powered Analysis)
搭載 Google Gemini 頂尖視覺模型，針對航空氣象標準進行深度優化。只需上傳或拍攝雲朵照片，AI 助教即刻進行專業研判：
*   **十大雲屬精準識別**：從卷雲 (Ci) 到積雨雲 (Cb)，無所遁形。
*   **雲種與變種分析**：識別莢狀雲、懸球雲等特殊形態。
*   **飛行影響評估**：分析亂流、結冰及能見度對飛行安全的潛在威脅。

### 2. 🌍 國際接軌：中英雙語切換 (Bilingual Support)
航空氣象是國際語言。本系統支援一鍵切換中英文介面，並在中文模式下保留 **WMO 標準拉丁文/英文學名**，幫助學員在實作中自然掌握國際氣象術語。

### 3. ⚠️ 顯著天氣警示 (Weather Alerts)
AI 不僅看雲，更看未來。當偵測到具有強烈氣象指標意義的雲狀（如積雨雲預示雷雨），系統會立即彈出琥珀色警示，強化學員對天氣演變的敏感度。

### 4. 📊 飛行高度層研判 (Altitude Layering)
自動歸類低、中、高雲及直展雲，並估計其飛行高度範圍，輔助飛行計畫之研判。

---

## 🛠️ 技術架構 (Tech Stack)

*   **Frontend**: React 18 + Vite (極速開發體驗)
*   **Styling**: Tailwind CSS (現代化、響應式設計)
*   **AI Engine**: Google Gemini API (多模態視覺分析)
*   **Animations**: Framer Motion (流暢的互動體驗)
*   **Icons**: Lucide React (專業航空感圖標)

---

## 🎓 給學員的學習建議

1.  **實地觀測**：在校園或機場跑道旁，利用本工具進行即時對照。
2.  **術語對齊**：切換至英文模式，熟悉 METAR/TAF 中常用的氣象詞彙。
3.  **歷史回顧**：利用歷史紀錄功能，觀察同一地點在不同天氣系統下的雲狀演變。

---

## 🎖️ 關於空軍航空技術學院 90 週年

自建校以來，空軍航空技術學院始終站在航空技術的最前線。在 90 週年之際，透過數位轉型與 AI 輔助教學，再次證明「專業領先」的決心。

> **「精準觀測，安全起飛。」** —— 獻給所有守護領空的氣象戰士。

---

## 🚀 快速開始

這裡有您在自家電腦上運行 App 所需的一切寶貝！

👀 **在 AI Studio 瞧瞧您的 App：** 
[https://ai.studio/apps/74176199-22df-4ce5-b8ef-5d25fd92dbe6?fullscreenApplet=true](https://ai.studio/apps/74176199-22df-4ce5-b8ef-5d25fd92dbe6?fullscreenApplet=true)
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />

1.  開啟應用程式。
2.  點擊「啟動即時觀測」或上傳照片。
3.  獲取 AI 助教的專業研判。
4.  切換語言，挑戰你的國際氣象力！

### 💻 在本機端運行 (Running Locally)

想要在自己的電腦上部署這個 AI 助教嗎？請按照以下步驟操作：

1.  **複製專案**：
    ```bash
    git clone <your-repo-url>
    cd react-example
    ```

2.  **安裝依賴**：
    ```bash
    npm install
    ```

3.  **設定環境變數**：
    在專案根目錄建立 `.env` 檔案，並填入您的 Gemini API Key：
    ```env
    GEMINI_API_KEY=您的_API_KEY_在此
    ```
    *(您可以從 [Google AI Studio](https://aistudio.google.com/app/apikey) 獲取免費的 API Key)*

4.  **啟動開發伺服器**：
    ```bash
    npm run dev
    ```

5.  **開啟瀏覽器**：
    造訪 `http://localhost:3000` 即可開始觀測！

---

*Developed with ❤️ and Gemini for the 90th Anniversary of AFIT.*
