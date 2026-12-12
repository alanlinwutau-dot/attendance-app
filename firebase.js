/* Firebase 連線模組：登入與打卡資料庫（firebaseConfig 是公開設定，安全靠 Firestore 規則） */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    query,
    orderBy,
    limit,
    serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

const firebaseConfig = {
    apiKey: 'AIzaSyB8Gd1-vQkghDupCBCK7Xw5ERhRUPieYqM',
    authDomain: 'attendance-app-76475.firebaseapp.com',
    projectId: 'attendance-app-76475',
    storageBucket: 'attendance-app-76475.firebasestorage.app',
    messagingSenderId: '1042341768730',
    appId: '1:1042341768730:web:2734f8e800364758262ba3',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// 取得目前登入者，沒登入就丟出錯誤
const needUser = () => {
    const u = auth.currentUser;
    if (!u) throw new Error('尚未登入');
    return u;
};

// 掛到全域，讓非模組的 app.js 使用
window.fb = {
    signUp: (email, password) => createUserWithEmailAndPassword(auth, email, password),
    signIn: (email, password) => signInWithEmailAndPassword(auth, email, password),
    signOut: () => signOut(auth),
    onAuth: (callback) => onAuthStateChanged(auth, callback),

    // 新增一筆打卡紀錄：users/{uid}/punches/{自動編號}
    addPunch: async (data) => {
        const u = needUser();
        return addDoc(collection(db, 'users', u.uid, 'punches'), {
            lat: data.lat,
            lng: data.lng,
            accuracy: data.accuracy,
            time: serverTimestamp(),
        });
    },

    // 讀取最近 50 筆，最新的在前面
    listPunches: async () => {
        const u = needUser();
        const q = query(
            collection(db, 'users', u.uid, 'punches'),
            orderBy('time', 'desc'),
            limit(50)
        );
        const snap = await getDocs(q);
        return snap.docs.map((d) => {
            const x = d.data();
            return {
                id: d.id,
                time: x.time ? x.time.toDate() : null,
                lat: x.lat,
                lng: x.lng,
                accuracy: x.accuracy,
            };
        });
    },
};

// 通知 app.js：Firebase 已就緒
window.dispatchEvent(new Event('fb-ready'));
