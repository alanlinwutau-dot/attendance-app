/* 里程檢視模組：在地圖上顯示位置與追蹤路線 */
(() => {
    let currentTracker = null; // 記住目前的追蹤器

    window.renderMileageView = (container) => {
        // 若已有舊追蹤器，先停止
        if (currentTracker) {
            currentTracker.stop();
            currentTracker = null;
        }

        // 清空 container，並建立外層容器避免被橫向並排
        container.innerHTML = '';
        const outerDiv = document.createElement('div');
        outerDiv.style.width = '100%';
        container.appendChild(outerDiv);

        // 地圖容器
        const mapDiv = document.createElement('div');
        mapDiv.style.height = '300px';
        mapDiv.style.width = '100%';
        mapDiv.style.marginBottom = '10px';
        outerDiv.appendChild(mapDiv);

        // 建立 Leaflet 地圖
        const map = L.map(mapDiv).setView([23.7, 121], 8);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap 貢獻者'
        }).addTo(map);

        // 取得目前位置並放標記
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

        // 控制區：按鈕與里程文字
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

        // 建立追蹤器（參數是一個函式）
        let polyline = null; // 只建立一次，之後用 setLatLngs 更新
        currentTracker = window.createTracker(({ meters, points }) => {
            // 更新里程文字
            mileageSpan.textContent = '里程：' + (meters / 1000).toFixed(2) + ' 公里';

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

        // 開始追蹤：先重設、清除舊路線，再開始
        startBtn.addEventListener('click', () => {
            currentTracker.reset();
            if (polyline) {
                polyline.setLatLngs([]);
            }
            mileageSpan.textContent = '里程：0.00 公里';
            currentTracker.start();
        });

        // 停止追蹤
        stopBtn.addEventListener('click', () => {
            currentTracker.stop();
        });
    };
})();
