/**
 * 建立追蹤器物件
 * @param {Function} onUpdate - 每次更新時呼叫，參數為 { meters: 累計公尺, points: [[lat, lng], ...] }
 * @returns {{ start: Function, stop: Function, reset: Function, getMeters: Function }}
 */
window.createTracker = function(onUpdate) {
    // 追蹤 ID，null 表示未啟動
    let watchId = null;
    // 已接受的座標點陣列，格式為 [緯度, 經度]
    const points = [];
    // 累計的公尺數
    let totalMeters = 0;

    // 位置更新成功的回呼
    function handlePosition(pos) {
        const { latitude, longitude, accuracy } = pos.coords;

        // 若定位精度差於 50 公尺則捨棄
        if (accuracy > 50) {
            return;
        }

        const newPoint = [latitude, longitude];

        // 若已有前一個有效點，計算距離
        if (points.length > 0) {
            const lastPoint = points[points.length - 1];
            const distance = window.haversineMeters(lastPoint[0], lastPoint[1], newPoint[0], newPoint[1]);

            // 若距離小於 5 公尺則捨棄
            if (distance < 5) {
                return;
            }

            // 累加距離
            totalMeters += distance;
        }

        // 加入新點
        points.push(newPoint);

        // 呼叫更新回呼
        if (typeof onUpdate === "function") {
            onUpdate({ meters: totalMeters, points: points.slice() });
        }
    }

    // 位置更新失敗的回呼
    function handleError(err) {
        // 以繁體中文提示錯誤訊息
        alert("定位失敗，請檢查裝置設定或允許定位權限。");
        console.error(err);
    }

    return {
        // 開始追蹤
        start: function () {
            if (watchId !== null) {
                // 已在追蹤中，避免重複啟動
                return;
            }
            watchId = navigator.geolocation.watchPosition(
                handlePosition,
                handleError,
                { enableHighAccuracy: true }
            );
        },
        // 停止追蹤
        stop: function () {
            if (watchId !== null) {
                navigator.geolocation.clearWatch(watchId);
                watchId = null;
            }
        },
        // 重設追蹤資料
        reset: function () {
            points.length = 0;
            totalMeters = 0;
        },
        // 取得累計公尺
        getMeters: function () {
            return totalMeters;
        }
    };
};
