/*
 * 這是暫時版，之後會換成 Firebase
 * 使用純 JavaScript、HTML、CSS 實作簡易的登入/註冊與主畫面切換。
 */

(() => {
    const app = document.getElementById('app');

    // 取得已儲存的使用者資料 (username => password)