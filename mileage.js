/**
 * 里程/地圖分頁模組
 * 使用 Leaflet 與 OpenStreetMap 顯示目前位置與地圖
 */

// 定義全域函式 renderMileage，用來渲染地圖畫面
window.renderMileage = function(container) {
    // 清空容器
    container.innerHTML = '';

    // 建立地圖 DOM 元素，設定高度為 300px
    const mapContainer = document.createElement('div');
    mapContainer.style.width = '100%';
    mapContainer.style.height = '300px';
    container.appendChild(mapContainer);

    // 透過瀏覽器地理定位取得目前位置
    if (!navigator.geolocation) {
        alert('您的瀏覽器不支援地理定位功能');
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            // 初始化 Leaflet 地圖，設定中心點與縮放層級 16
            const map = L.map(mapContainer).setView([lat, lng], 16);

            // 加入 OpenStreetMap 圖磚，並附上版權宣告
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: 19,
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 貢獻者'
            }).addTo(map);

            // 在目前位置加上標記
            L.marker([lat, lng]).addTo(map)
                .bindPopup('您目前的位置')
                .openPopup();
        },
        (error) => {
            alert('取得位置失敗：' + error.message);
        }
    );
};
