/*
 * 這是暫時版，之後會換成 Firebase
 * 使用純 JavaScript、HTML、CSS 實作簡易的登入/註冊與主畫面切換。
 * 功能說明：
 * 1. 以 localStorage 暫存使用者帳號 (username => password)。
 * 2. 登入成功後會記住登入狀態，重新開啟頁面會直接進入主畫面。
 * 3. 主畫面上方顯示使用者帳號與「登出」按鈕，下方有「打卡」與「里程」兩個分頁，
 *    目前分頁內容皆顯示「功能建置中」。
 */

(() => {
    /*** 常數與全域變數 ***/
    const app = document.getElementById('app');
    const STORAGE_USERS = 'users';          // 儲存所有使用者的物件
    const STORAGE_CURRENT = 'currentUser'; // 儲存目前登入的使用者名稱

    // 讀取已儲存的使用者資料，若無則回傳空物件
    const loadUsers = () => {
        const data = localStorage.getItem(STORAGE_USERS);
        return data ? JSON.parse(data) : {};
    };

    // 儲存使用者資料
    const saveUsers = (users) => {
        localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
    };

    // 取得目前登入的使用者名稱
    const getCurrentUser = () => localStorage.getItem(STORAGE_CURRENT);

    // 設定目前登入的使用者名稱
    const setCurrentUser = (username) => {
        if (username) {
            localStorage.setItem(STORAGE_CURRENT, username);
        } else {
            localStorage.removeItem(STORAGE_CURRENT);
        }
    };

    /*** UI 渲染函式 ***/

    // 渲染登入 / 註冊畫面
    const renderAuth = (mode = 'login') => {
        // 清空畫面
        app.innerHTML = '';

        // 建立卡片容器
        const card = document.createElement('div');
        card.className = 'form-card';

        // 標題
        const title = document.createElement('h2');
        title.textContent = mode === 'login' ? '登入' : '註冊';
        card.appendChild(title);

        // 表單
        const form = document.createElement('form');

        // 帳號欄位
        const labelUser = document.createElement('label');
        labelUser.textContent = '帳號';
        const inputUser = document.createElement('input');
        inputUser.type = 'text';
        inputUser.required = true;
        inputUser.placeholder = '請輸入帳號';
        form.appendChild(labelUser);
        form.appendChild(inputUser);

        // 密碼欄位
        const labelPwd = document.createElement('label');
        labelPwd.textContent = '密碼';
        const inputPwd = document.createElement('input');
        inputPwd.type = 'password';
        inputPwd.required = true;
        inputPwd.placeholder = '請輸入密碼';
        form.appendChild(labelPwd);
        form.appendChild(inputPwd);

        // 送出按鈕
        const submitBtn = document.createElement('button');
        submitBtn.type = 'submit';
        submitBtn.textContent = mode === 'login' ? '登入' : '註冊';
        form.appendChild(submitBtn);

        card.appendChild(form);

        // 切換登入與註冊模式的文字連結
        const toggleLink = document.createElement('a');
        toggleLink.href = '#';
        toggleLink.textContent = mode === 'login' ? '還沒帳號？點此註冊' : '已有帳號？點此登入';
        toggleLink.style.display = 'block';
        toggleLink.style.textAlign = 'center';
        toggleLink.style.marginTop = '1rem';
        toggleLink.style.color = '#0066cc';
        toggleLink.style.textDecoration = 'none';
        toggleLink.addEventListener('click', (e) => {
            e.preventDefault();
            renderAuth(mode === 'login' ? 'register' : 'login');
        });
        card.appendChild(toggleLink);

        // 表單送出事件處理
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = inputUser.value.trim();
            const password = inputPwd.value;
            const users = loadUsers();

            if (mode === 'register') {
                if (users[username]) {
                    alert('此帳號已存在，請直接登入或使用其他帳號');
                    return;
                }
                users[username] = password;
                saveUsers(users);
                alert('註冊成功，請登入');
                renderAuth('login');
            } else {
                if (!users[username] || users[username] !== password) {
                    alert('帳號或密碼錯誤');
                    return;
                }
                setCurrentUser(username);
                renderMain();
            }
        });

        app.appendChild(card);
    };

    // 渲染主畫面
    const renderMain = () => {
        app.innerHTML = '';

        // 標題區：使用者帳號與登出按鈕
        const header = document.createElement('div');
        header.className = 'header';

        const userInfo = document.createElement('div');
        userInfo.textContent = `目前使用者：${getCurrentUser()}`;
        header.appendChild(userInfo);

        const logoutBtn = document.createElement('button');
        logoutBtn.textContent = '登出';
        logoutBtn.addEventListener('click', () => {
            setCurrentUser(null);
            renderAuth('login');
        });
        header.appendChild(logoutBtn);

        app.appendChild(header);

        // 分頁按鈕
        const tabBar = document.createElement('div');
        tabBar.className = 'tab-bar';

        const tabs = [
            { id: 'punch', label: '打卡' },
            { id: 'mileage', label: '里程' }
        ];

        let activeTab = 'punch';

        tabs.forEach(tab => {
            const btn = document.createElement('button');
            btn.textContent = tab.label;
            if (tab.id === activeTab) {
                btn.className = 'active';
            }
            btn.addEventListener('click', () => {
                activeTab = tab.id;
                Array.from(tabBar.children).forEach(b => {
                    b.classList.toggle('active', b.textContent === tab.label);
                });
                renderContent();
            });
            tabBar.appendChild(btn);
        });

        app.appendChild(tabBar);

        // 內容區
        const content = document.createElement('div');
        content.className = 'content';
        app.appendChild(content);

        // 渲染打卡紀錄清單
        const renderPunchRecords = (listEl) => {
            listEl.innerHTML = '';
            const key = 'punch_' + getCurrentUser();
            const records = JSON.parse(localStorage.getItem(key) || '[]');
            // 依時間由新到舊排序
            records.sort((a, b) => new Date(b.時間) - new Date(a.時間));
            if (records.length === 0) {
                const li = document.createElement('li');
                li.textContent = '尚無打卡紀錄';
                li.style.padding = '0.5rem';
                li.style.color = '#888';
                listEl.appendChild(li);
                return;
            }
            records.forEach(rec => {
                const li = document.createElement('li');
                li.style.padding = '0.5rem';
                li.style.borderBottom = '1px solid #eee';
                li.style.fontSize = '0.9rem';
                li.innerHTML = `
                    <div><strong>時間：</strong>${rec.時間}</div>
                    <div><strong>緯度：</strong>${rec.緯度}</div>
                    <div><strong>經度：</strong>${rec.經度}</div>
                `;
                listEl.appendChild(li);
            });
        };

        // 內容更新函式
        const renderContent = () => {
            content.innerHTML = '';
            if (activeTab === 'punch') {
                // 打卡畫面
                const punchBtn = document.createElement('button');
                punchBtn.textContent = '打卡';
                punchBtn.addEventListener('click', () => {
                    navigator.geolocation.getCurrentPosition(
                        (pos) => {
                            const record = {
                                帳號: getCurrentUser(),
                                時間: new Date().toLocaleString('zh-TW'),
                                緯度: pos.coords.latitude.toFixed(5),
                                經度: pos.coords.longitude.toFixed(5)
                            };
                            const key = 'punch_' + getCurrentUser();
                            const existing = JSON.parse(localStorage.getItem(key) || '[]');
                            existing.push(record);
                            localStorage.setItem(key, JSON.stringify(existing));
                            alert('打卡成功');
                            renderPunchRecords(punchList);
                        },
                        (err) => {
                            alert('取得位置失敗：' + err.message);
                        }
                    );
                });
                content.appendChild(punchBtn);

                // 打卡紀錄清單
                const listTitle = document.createElement('h3');
                listTitle.textContent = '打卡紀錄';
                listTitle.style.marginTop = '1.5rem';
                content.appendChild(listTitle);

                const punchList = document.createElement('ul');
                punchList.style.listStyle = 'none';
                content.appendChild(punchList);
            } else {
                // 里程畫面：呼叫 renderMileageView 渲染地圖
                if (typeof renderMileageView === 'function') {
                    renderMileageView(content);
                } else {
                    content.textContent = '里程模組載入失敗';
                }
            }
        };

        // 初始渲染內容
        renderContent();
    };

    // 初始化
    if (getCurrentUser()) {
        renderMain();
    } else {
        renderAuth();
    }
})();
