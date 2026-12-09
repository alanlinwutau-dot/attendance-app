/* 里程檢視模組：在地圖上顯示位置與追蹤路線 */
(() => {
    let currentTracker = null; // 模組層級變數，記住目前的追蹤器

    window.renderMileageView = (container) => {
        // 若已有舊追蹤器，先停止
        if (currentTracker) {
            currentTracker.stop();
            currentTracker = null;
        }

        // 清空 container
        container.innerHTML = '';

        // 建立地圖容器
        const mapDiv = document.createElement('div');
        mapDiv.style.height = '300px';
        mapDiv.style.width = '100%';
        mapDiv.style.marginBottom = '10px';
        container.appendChild(mapDiv);

        // 建立 Leaflet 地圖
        const map = L.map(mapDiv).setView([23.7, 121], 8);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap 貢獻者'
        }).addTo(map);

        // 取得目前位置
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const latlng = [pos.coords.latitude, pos.coords.longitude];
                map.setView(latlng, 16);
                L.marker(latlng).addTo(map);
            },
            (err) => {
                alert('取得位置失敗：' + err.message);
            }
        );

        // 建立外層容器
        const outerDiv = document.createElement('div');
        outerDiv.style.width = '100%';

        // 建立地圖容器
        const mapDiv = document.createElement('div');
        mapDiv.style.height = '300px';
        mapDiv.style.width = '100%';
        mapDiv.style.marginBottom = '10px';
        outerDiv.appendChild(mapDiv);

        // 建立控制區
        const controlDiv = document.createElement('div');
        controlDiv.style.marginBottom = '10px';

        const startBtn = document.createElement('button');
        startBtn.textContent = '開始追蹤';
        startBtn.style.marginRight = '10px';

        const stopBtn = document.createElement('button');
        stopBtn.textContent = '停止追蹤';

        const mileageSpan = document.createElement('span');
        mileageSpan.textContent = '里程：0.00 公里';
        mileageSpan.style.marginLeft = '10px';

        controlDiv.appendChild(startBtn);
        controlDiv.appendChild(stopBtn);
        controlDiv.appendChild(mileageSpan);
        outerDiv.appendChild(controlDiv);

        container.appendChild(outerDiv);

        // 建立追蹤器
        let polyline = null; // 只建立一次，之後用 setLatLngs 更新
        currentTracker = window.createTracker(({ meters, points }) => {
            // 更新里程文字
            mileageSpan.textContent = `里程：${(meters / 1000).toFixed(2)} 公里`;

            // 繪製或更新路線
            if (points.length > 0) {
                if (!polyline) {
                    polyline = L.polyline(points, { color: 'blue' }).addTo(map);
                } else {
                    polyline.setLatLngs(points);
                }
                // 把地圖中心移到最後一個點
                map.setView(points[points.length - 1]);
            }
        });

        // 開始追蹤按鈕
        startBtn.addEventListener('click', () => {
            currentTracker.reset();
            currentTracker.start();
            // 清除地圖上的舊路線
            if (polyline) {
                polyline.setLatLngs([]);
            }
        });

        // 停止追蹤按鈕
        stopBtn.addEventListener('click', () => {
            currentTracker.stop();
        });
    };
})();
