/* 主程式：登入、主畫面、打卡（Firebase 版） */
(() => {
    const app = document.getElementById('app');

    // 建立元素的小工具：標籤、文字、樣式、其他屬性
    const el = (tag, text = '', css = '', props = {}) => {
        const e = document.createElement(tag);
        Object.assign(e, props);
        if (text) e.textContent = text;
        if (css) e.style.cssText = css;
        return e;
    };

    // 登入錯誤代碼轉成繁體中文
    const authMessage = (err) => {
        const map = {
            'auth/invalid-email': '電子郵件格式不正確',
            'auth/email-already-in-use': '此電子郵件已經註冊過，請直接登入',
            'auth/weak-password': '密碼太短，至少需要 6 個字元',
            'auth/invalid-credential': '電子郵件或密碼錯誤',
            'auth/user-not-found': '電子郵件或密碼錯誤',
            'auth/wrong-password': '電子郵件或密碼錯誤',
            'auth/too-many-requests': '嘗試次數過多，請稍後再試',
            'auth/network-request-failed': '網路連線失敗，請檢查網路',
            'auth/operation-not-allowed': '尚未啟用電子郵件登入，請檢查 Firebase 設定',
        };
        const code = err && err.code;
        return map[code] || '操作失敗：' + (code || (err && err.message) || '未知錯誤');
    };

    // 定位錯誤轉成繁體中文
    const geoMessage = (err) => {
        if (err && err.code === 1) return '定位權限被拒絕，請在瀏覽器設定中允許位置';
        if (err && err.code === 3) return '定位逾時，請到訊號較好的地方再試';
        return '目前無法取得位置';
    };

    // 登入／註冊畫面
    const renderAuth = (mode = 'login') => {
        app.innerHTML = '';
        const isLogin = mode === 'login';
        const card = el('div', '', '', { className: 'form-card' });
        card.appendChild(el('h2', isLogin ? '登入' : '註冊'));

        const form = el('form');
        form.appendChild(el('label', '電子郵件'));
        const email = el('input', '', '', {
            type: 'email',
            required: true,
            placeholder: '請輸入電子郵件',
            autocomplete: 'email',
        });
        form.appendChild(email);

        form.appendChild(el('label', '密碼'));
        const pwd = el('input', '', '', {
            type: 'password',
            required: true,
            minLength: 6,
            placeholder: isLogin ? '請輸入密碼' : '至少 6 個字元',
            autocomplete: isLogin ? 'current-password' : 'new-password',
        });
        form.appendChild(pwd);

        const group = el('div', '', '', { className: 'btn-group' });
        const submit = el('button', isLogin ? '登入' : '註冊', '', { type: 'submit' });
        group.appendChild(submit);
        form.appendChild(group);

        const msg = el('p', '', 'margin-top:0.8rem;color:#c00;font-size:0.9rem;min-height:1.2em;');
        form.appendChild(msg);

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            submit.disabled = true;
            msg.textContent = '';
            try {
                if (isLogin) await window.fb.signIn(email.value.trim(), pwd.value);
                else await window.fb.signUp(email.value.trim(), pwd.value);
                // 成功後由 onAuth 負責切換到主畫面
            } catch (err) {
                msg.textContent = authMessage(err);
                submit.disabled = false;
            }
        });

        const toggle = el(
            'a',
            isLogin ? '還沒有帳號？點此註冊' : '已有帳號？點此登入',
            'display:block;text-align:center;margin-top:1rem;color:#0066cc;cursor:pointer;',
            { href: '#' }
        );
        toggle.addEventListener('click', (e) => {
            e.preventDefault();
            renderAuth(isLogin ? 'register' : 'login');
        });

        card.appendChild(form);
        card.appendChild(toggle);
        app.appendChild(card);
    };

    // 打卡畫面
    const renderPunch = (container) => {
        const wrap = el('div', '', 'width:100%;text-align:center;');
        const btn = el('button', '打卡', 'padding:1rem 2.5rem;font-size:1.3rem;margin:1rem 0;');
        const status = el('p', '', 'min-height:1.4em;margin-bottom:0.5rem;');
        const noLocBtn = el('button', '改為不含位置打卡', 'display:none;margin-bottom:0.5rem;');
        const title = el('h3', '打卡紀錄', 'margin:1rem 0 0.5rem;text-align:left;');
        const list = el('ul', '', 'list-style:none;text-align:left;padding:0;');

        // 從資料庫讀取並顯示紀錄
        const loadList = async () => {
            list.innerHTML = '';
            try {
                const rows = await window.fb.listPunches();
                if (rows.length === 0) {
                    list.appendChild(el('li', '尚無打卡紀錄', 'padding:0.5rem;color:#888;'));
                    return;
                }
                rows.forEach((r) => {
                    const li = el('li', '', 'padding:0.5rem;border-bottom:1px solid #eee;font-size:0.9rem;');
                    li.appendChild(el('div', '時間：' + (r.time ? r.time.toLocaleString('zh-TW') : '剛剛')));
                    li.appendChild(
                        el('div', r.lat != null ? '位置：' + r.lat.toFixed(5) + ', ' + r.lng.toFixed(5) : '位置：未提供')
                    );
                    list.appendChild(li);
                });
            } catch (err) {
                list.appendChild(
                    el('li', '讀取紀錄失敗：' + (err.code || err.message), 'padding:0.5rem;color:#c00;')
                );
            }
        };

        // 寫入一筆打卡（coords 為 null 代表不含位置）
        const doPunch = async (coords) => {
            btn.disabled = true;
            noLocBtn.style.display = 'none';
            status.style.color = '';
            status.textContent = '儲存中…';
            try {
                await window.fb.addPunch(
                    coords
                        ? { lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy }
                        : { lat: null, lng: null, accuracy: null }
                );
                status.textContent = '打卡成功';
                await loadList();
            } catch (err) {
                status.style.color = '#c00';
                status.textContent = '打卡失敗：' + (err.code || err.message);
            }
            btn.disabled = false;
        };

        btn.addEventListener('click', () => {
            status.style.color = '';
            noLocBtn.style.display = 'none';
            if (!navigator.geolocation) {
                status.style.color = '#c00';
                status.textContent = '此瀏覽器不支援定位';
                noLocBtn.style.display = 'inline-block';
                return;
            }
            btn.disabled = true;
            status.textContent = '定位中…';
            navigator.geolocation.getCurrentPosition(
                (pos) => doPunch(pos.coords),
                (err) => {
                    btn.disabled = false;
                    status.style.color = '#c00';
                    status.textContent = '取得位置失敗：' + geoMessage(err);
                    noLocBtn.style.display = 'inline-block';
                },
                { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
            );
        });
        noLocBtn.addEventListener('click', () => doPunch(null));

        [btn, status, noLocBtn, title, list].forEach((n) => wrap.appendChild(n));
        container.appendChild(wrap);
        loadList();
    };

    // 主畫面：上方使用者與登出，下方分頁
    const renderMain = (user) => {
        app.innerHTML = '';

        const header = el('div', '', '', { className: 'header' });
        header.appendChild(el('div', '目前使用者：' + user.email));
        const logout = el('button', '登出');
        logout.addEventListener('click', () => window.fb.signOut());
        header.appendChild(logout);
        app.appendChild(header);

        const tabBar = el('div', '', '', { className: 'tab-bar' });
        const content = el('div', '', '', { className: 'content' });
        let active = 'punch';

        const renderContent = () => {
            content.innerHTML = '';
            content.style.alignItems = 'flex-start';
            content.style.overflowY = 'auto';
            if (active === 'punch') {
                renderPunch(content);
            } else if (typeof renderMileageView === 'function') {
                renderMileageView(content);
            } else {
                content.textContent = '里程模組載入失敗';
            }
        };

        [
            { id: 'punch', label: '打卡' },
            { id: 'mileage', label: '里程' },
        ].forEach((t) => {
            const b = el('button', t.label, '', { className: t.id === active ? 'active' : '' });
            b.addEventListener('click', () => {
                active = t.id;
                Array.from(tabBar.children).forEach((x) => x.classList.toggle('active', x === b));
                renderContent();
            });
            tabBar.appendChild(b);
        });

        app.appendChild(tabBar);
        app.appendChild(content);
        renderContent();
    };

    // 啟動：等 Firebase 就緒後，依登入狀態切換畫面
    const start = () => {
        window.fb.onAuth((user) => {
            if (user) renderMain(user);
            else renderAuth('login');
        });
    };

    app.textContent = '載入中…';
    if (window.fb) start();
    else window.addEventListener('fb-ready', start, { once: true });

    setTimeout(() => {
        if (!window.fb) app.textContent = '無法載入 Firebase，請檢查網路後重新整理頁面';
    }, 10000);
})();
