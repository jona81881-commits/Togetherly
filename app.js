/* ==========================================================================
   Togetherly App Logic
   ========================================================================== */

// --- Global State ---
let state = {
    isLoggedIn: false,
    isConnected: false,
    user: {
        name: "Kamu",
        email: "pasangan@togetherly.com"
    },
    partner: {
        name: "Adelia",
        code: "TOG-1234",
        relationshipStatus: "💞 Pasangan Romantis"
    },
    anniversaryDate: "2024-11-15", // Default jadian
    userMood: "",
    partnerMood: "😍",
    quizScore: {
        user: 80,
        partner: 70
    },
    xpPoints: 180,
    chatMessages: [],
    dates: [],
    gallery: [],
    timeline: [],
    notes: [],
    dailyQuestion: {
        userAnswered: false,
        userAnswer: "",
        partnerAnswer: "Saat kamu telepon aku tadi siang pas lagi capek-capeknya kerja. Suaramu langsung bikin lelahku hilang! 🥰"
    }
};

// Routing History Stack
let screenHistory = ['screen-splash'];

// Web Audio API Ambient Music Synth
let audioCtx = null;
let synthInterval = null;
let isMusicPlaying = false;

// Pre-packaged Seed Data
const DEFAULT_CHAT = [
    { id: 1, sender: "partner", text: "Hai sayang! Kamu lagi apa?", time: "10:30", type: "text" },
    { id: 2, sender: "user", text: "Hai juga! Lagi nyiapin kerjaan nih. Kamu sendiri?", time: "10:32", type: "text" },
    { id: 3, sender: "partner", text: "Baru selesai meeting. Nanti sore jadi jalan kan? 🎬", time: "10:33", type: "text" },
    { id: 4, sender: "user", text: "Jadi dong! Aku udah booking tiket nonton bioskop jam 17:00 ya.", time: "10:35", type: "text" },
    { id: 5, sender: "partner", text: "Yaaay! Makasih sayang, makin sayang deh ❤️", time: "10:36", type: "text" }
];

const DEFAULT_DATES = [
    { id: 1, title: "Makan Malam Anniversary", category: "🍽️ Makan malam", time: "2026-11-15T19:00", location: "The Edge Rooftop Restaurant", notes: "Dresscode: Semi Formal. Meja nomor 12 dekat kolam renang.", reminder: true, past: false },
    { id: 2, title: "Nonton Film Romantis", category: "🎬 Nonton film", time: "2026-06-20T17:00", location: "CGV Grand Indonesia", notes: "Nonton film romantis terbaru, popcorn caramel wajib!", reminder: true, past: false },
    { id: 3, title: "Liburan Akhir Pekan", category: "✈️ Liburan", time: "2026-08-14T08:00", location: "Villa Canggu Bali", notes: "Tiket pesawat PP aman, tinggal sewa motor di sana.", reminder: true, past: false }
];

const DEFAULT_GALLERY = [
    { id: 1, title: "Makan Siang Pertama", category: "First Date", url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200' viewBox='0 0 300 200'><rect width='100%' height='100%' fill='%23FFD9E6'/><text x='50%25' y='50%25' fill='%23FF5C8A' font-size='20' font-family='sans-serif' text-anchor='middle'>🍽️ First Date Coffee</text></svg>", caption: "Kopi pertama yang kita minum bareng di kafe dekat kampus. Masih canggung banget waktu itu! 😂", date: "2024-11-15" },
    { id: 2, title: "Di Pantai Sunset", category: "Liburan", url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200' viewBox='0 0 300 200'><rect width='100%' height='100%' fill='%23FFE4E1'/><text x='50%25' y='50%25' fill='%23FF5C8A' font-size='20' font-family='sans-serif' text-anchor='middle'>🌅 Pantai Sunset</text></svg>", caption: "Menikmati senja yang indah di pinggir pantai. Momen terbaik kita!", date: "2025-05-12" },
    { id: 3, title: "Kejutan Ulang Tahun", category: "Anniversary", url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200' viewBox='0 0 300 200'><rect width='100%' height='100%' fill='%23FFF0F5'/><text x='50%25' y='50%25' fill='%23FF5C8A' font-size='20' font-family='sans-serif' text-anchor='middle'>🎂 Birthday Surprise</text></svg>", caption: "Kejutan manis jam 12 malam. Capek tapi seneng banget luar biasa!", date: "2025-09-24" }
];

const DEFAULT_TIMELINE = [
    { id: 1, title: "Pertama Kali Bertemu", date: "2024-09-10", desc: "Kita tidak sengaja bertemu di perpustakaan kota saat berebut buku referensi yang sama. Lucu banget kalau diingat kembali!", icon: "📅" },
    { id: 2, title: "Hari Jadi Resmi Bersama (Anniversary)", date: "2024-11-15", desc: "Di bawah lampu taman gerimis manis, kamu meminta aku menjadi pasanganmu. Awal dari perjalanan panjang cinta kita ❤️", icon: "💍" },
    { id: 3, title: "Liburan Pertama ke Bandung", date: "2025-03-22", desc: "Jalan-jalan santai menikmati udara dingin Lembang, kulineran, dan foto-foto lucu di kebun teh.", icon: "✈️" }
];

const DEFAULT_NOTES = [
    { id: 1, title: "Wishlist Kencan Masa Depan 💫", content: "Camping romantis di Gunung Papandayan\nBikin makan malam bareng di rumah\nNonton konser musisi favorit kita\nKelas tembikar/keramik berdua", isChecklist: true, items: [
        { text: "Camping romantis di Gunung Papandayan", checked: false },
        { text: "Bikin makan malam bareng di rumah", checked: true },
        { text: "Nonton konser musisi favorit kita", checked: false },
        { text: "Kelas tembikar/keramik berdua", checked: false }
    ], type: "wishlist" },
    { id: 2, title: "Janji Kecil Kita ❤️", content: "1. Saling mengabari jika pergi jauh.\n2. Kalau marah, tidak boleh mendiamkan lebih dari 24 jam.\n3. Sempatkan 'Deep Talk' seminggu sekali.", isChecklist: false, type: "notes" }
];

// --- Initializer ---
document.addEventListener("DOMContentLoaded", () => {
    initClock();
    loadStateFromStorage();
    renderAllUI();
    setInterval(updateCountdown, 1000);
});

// Update Simulated System Time Clock
function initClock() {
    const clock = document.getElementById("status-clock");
    const updateTime = () => {
        const now = new Date();
        let hours = now.getHours().toString().padStart(2, '0');
        let minutes = now.getMinutes().toString().padStart(2, '0');
        clock.textContent = `${hours}:${minutes}`;
    };
    updateTime();
    setInterval(updateTime, 60000);
}

// --- Local Storage Management ---
function saveStateToStorage() {
    localStorage.setItem("togetherly_state", JSON.stringify(state));
}

function loadStateFromStorage() {
    const data = localStorage.getItem("togetherly_state");
    if (data) {
        state = JSON.parse(data);
    } else {
        // First Time initialization with mock seeds
        state.chatMessages = [...DEFAULT_CHAT];
        state.dates = [...DEFAULT_DATES];
        state.gallery = [...DEFAULT_GALLERY];
        state.timeline = [...DEFAULT_TIMELINE];
        state.notes = [...DEFAULT_NOTES];
        saveStateToStorage();
    }
}

// --- SPA Router ---
function navigateTo(screenId) {
    const currentActive = document.querySelector(".screen.active");
    if (currentActive) {
        currentActive.classList.remove("active");
    }
    
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.add("active");
        
        // Add to history
        if (screenHistory[screenHistory.length - 1] !== screenId) {
            screenHistory.push(screenId);
        }
        
        // Handle bottom navigation visibility
        toggleBottomNav(screenId);
        
        // Custom screen setup logics
        if (screenId === 'screen-chat') {
            renderChatMessages();
            // Automatically clear notification badge in menu
            document.getElementById("chat-nav-badge-count").classList.add("hidden");
        } else if (screenId === 'screen-mood-tracker') {
            renderMoodTracker();
        } else if (screenId === 'screen-date-planner') {
            renderDatePlanner();
        } else if (screenId === 'screen-gallery') {
            renderGallery();
            startSlideshowLoop();
        } else if (screenId === 'screen-timeline') {
            renderTimeline();
        } else if (screenId === 'screen-notes') {
            renderNotes();
        } else if (screenId === 'screen-games') {
            renderGamesScoreboard();
        } else if (screenId === 'screen-anniversary') {
            triggerConfetti("anniversary-confetti-canvas");
        } else if (screenId === 'screen-love-rescue') {
            enterLoveRescueMode();
        }
    }
}

function switchTab(screenId, btnElement) {
    navigateTo(screenId);
    
    // Update active tab visual
    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.remove("active");
    });
    if (btnElement) {
        btnElement.classList.add("active");
    } else {
        // fallback find button
        const tabs = ['screen-home', 'screen-chat', 'screen-games', 'screen-gallery', 'screen-profile'];
        const index = tabs.indexOf(screenId);
        if (index !== -1) {
            const btns = document.querySelectorAll(".phone-bottom-nav .nav-item");
            if (btns[index]) btns[index].classList.add("active");
        }
    }
}

function toggleBottomNav(screenId) {
    const bottomNav = document.getElementById("main-bottom-navigation");
    const activeTabs = ['screen-home', 'screen-chat', 'screen-games', 'screen-gallery', 'screen-profile'];
    
    if (state.isLoggedIn && state.isConnected && activeTabs.includes(screenId)) {
        bottomNav.classList.add("visible");
    } else {
        bottomNav.classList.remove("visible");
    }
}

function handleAndroidBack() {
    if (screenHistory.length > 1) {
        // Exit special love rescue mode audio if active
        if (screenHistory[screenHistory.length - 1] === 'screen-love-rescue') {
            exitLoveRescueMode();
            return;
        }
        
        screenHistory.pop(); // Remove current screen
        const prevScreen = screenHistory[screenHistory.length - 1];
        navigateTo(prevScreen);
        
        // Sync active bottom nav tab if it's a tab screen
        const activeTabs = ['screen-home', 'screen-chat', 'screen-games', 'screen-gallery', 'screen-profile'];
        if (activeTabs.includes(prevScreen)) {
            switchTab(prevScreen, null);
        }
    } else {
        showToast("Sudah di layar utama!");
    }
}

function handleAndroidHome() {
    if (state.isLoggedIn && state.isConnected) {
        navigateTo('screen-home');
        switchTab('screen-home', null);
    } else {
        navigateTo('screen-splash');
    }
}

// --- Toast notification system ---
function showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    
    let icon = "💡";
    if (type === "success") icon = "✅";
    if (type === "error") icon = "❌";
    
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = "slideDown 0.3s ease reverse forwards";
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 2800);
}

// --- Render All Static UI Elements from State ---
function renderAllUI() {
    // Check state settings
    if (state.isLoggedIn) {
        if (state.isConnected) {
            goToDashboardDirectly();
        } else {
            navigateTo('screen-connect');
        }
    } else {
        navigateTo('screen-splash');
    }
    
    // Text labels mapping
    updateProfileLabels();
    
    // Bind Dark mode class
    if (localStorage.getItem("dark_mode") === "true") {
        document.body.classList.add("dark-mode");
        const toggle = document.getElementById("settings-dark-mode");
        if (toggle) toggle.checked = true;
    }
}

function updateProfileLabels() {
    // Dynamic text replacement for Names
    document.querySelectorAll(".lbl-partner-name").forEach(el => el.textContent = state.partner.name);
    
    const elements = {
        "home-user-name": state.user.name,
        "home-partner-name": state.partner.name,
        "profile-user-name": state.user.name,
        "profile-partner-name": state.partner.name,
        "settings-user-name": state.user.name,
        "settings-partner-name": state.partner.name,
        "success-partner-name": state.partner.name,
        "games-user-name": state.user.name,
        "games-partner-name": state.partner.name
    };
    
    for (let id in elements) {
        const el = document.getElementById(id);
        if (el) {
            if (el.tagName === "INPUT") {
                el.value = elements[id];
            } else {
                el.textContent = elements[id];
            }
        }
    }
    
    // Set anniversary date picker value
    const datePicker = document.getElementById("anniversary-date");
    if (datePicker) datePicker.value = state.anniversaryDate;
    
    const settingsDatePicker = document.getElementById("settings-anniversary");
    if (settingsDatePicker) settingsDatePicker.value = state.anniversaryDate;
    
    // Recalculate days
    calculateDaysTogether();
}

function calculateDaysTogether() {
    const annDate = new Date(state.anniversaryDate);
    const today = new Date();
    
    const timeDiff = today.getTime() - annDate.getTime();
    const days = Math.max(0, Math.floor(timeDiff / (1000 * 3600 * 24)));
    
    const daysString = `${days} Hari ❤️`;
    
    const homeCounter = document.getElementById("home-counter-days");
    if (homeCounter) homeCounter.textContent = daysString;
    
    const homeDateString = document.getElementById("home-anniversary-date-string");
    if (homeDateString) {
        homeDateString.textContent = formatDateIndo(state.anniversaryDate);
    }
    
    const profileDateString = document.getElementById("profile-anniversary-date");
    if (profileDateString) {
        profileDateString.textContent = formatDateIndo(state.anniversaryDate);
    }
    
    const profileStatDays = document.getElementById("profile-stat-days");
    if (profileStatDays) profileStatDays.textContent = days;
}

// Date Formatter Indo
function formatDateIndo(dateStr) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', options);
}

// --- Onboarding Slider logic ---
let currentOnboardingIndex = 0;
function setSlide(index) {
    currentOnboardingIndex = index;
    const carousel = document.getElementById("onboarding-carousel");
    carousel.style.transform = `translateX(-${index * 33.3333}%)`;
    
    // Indicators
    const indicators = document.querySelectorAll(".carousel-indicators .indicator");
    indicators.forEach((ind, i) => {
        if (i === index) ind.classList.add("active");
        else ind.classList.remove("active");
    });
    
    // Buttons visibility
    const skipBtn = document.getElementById("btn-skip-onboard");
    const nextBtn = document.getElementById("btn-next-onboard");
    const finishBtn = document.getElementById("btn-finish-onboard");
    
    if (index === 2) {
        skipBtn.classList.add("hidden");
        nextBtn.classList.add("hidden");
        finishBtn.classList.remove("hidden");
    } else {
        skipBtn.classList.remove("hidden");
        nextBtn.classList.remove("hidden");
        finishBtn.classList.add("hidden");
    }
}

function nextSlide() {
    if (currentOnboardingIndex < 2) {
        setSlide(currentOnboardingIndex + 1);
    }
}

// Swipe Simulation placeholder
let touchStartX = 0;
let touchEndX = 0;
const onboardCarousel = document.getElementById("screen-onboarding");
if (onboardCarousel) {
    onboardCarousel.addEventListener('touchstart', e => {
        touchStartX = e.changedTouches[0].screenX;
    }, false);
    onboardCarousel.addEventListener('touchend', e => {
        touchEndX = e.changedTouches[0].screenX;
        handleOnboardSwipe();
    }, false);
}

function handleOnboardSwipe() {
    const swipeDistance = touchEndX - touchStartX;
    if (Math.abs(swipeDistance) > 50) {
        if (swipeDistance < 0) {
            // swipe left -> next slide
            nextSlide();
        } else {
            // swipe right -> prev slide
            if (currentOnboardingIndex > 0) {
                setSlide(currentOnboardingIndex - 1);
            }
        }
    }
}

// --- 3. Authentication Logics ---
function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById("login-email").value;
    const pass = document.getElementById("login-password").value;
    
    // Mock authentication check
    if (email && pass) {
        state.isLoggedIn = true;
        state.user.email = email;
        saveStateToStorage();
        showToast("Login Berhasil!", "success");
        navigateTo('screen-connect');
    }
}

function handleRegister(event) {
    event.preventDefault();
    const name = document.getElementById("register-name").value;
    const email = document.getElementById("register-email").value;
    const pass = document.getElementById("register-password").value;
    const confirm = document.getElementById("register-confirm").value;
    
    if (pass !== confirm) {
        showToast("Konfirmasi sandi tidak sesuai!", "error");
        return;
    }
    
    if (name && email && pass) {
        state.user.name = name;
        state.isLoggedIn = true;
        saveStateToStorage();
        showToast("Registrasi Berhasil! Hubungkan dengan Pasangan.", "success");
        updateProfileLabels();
        navigateTo('screen-connect');
    }
}

function switchAuthMode(mode) {
    if (mode === 'register') {
        navigateTo('screen-register');
    } else {
        navigateTo('screen-login');
    }
}

function togglePasswordVisibility(fieldId) {
    const input = document.getElementById(fieldId);
    if (input.type === "password") {
        input.type = "text";
    } else {
        input.type = "password";
    }
}

function handleSocialLogin(platform) {
    showToast(`Masuk dengan ${platform} berhasil!`, "success");
    state.isLoggedIn = true;
    saveStateToStorage();
    navigateTo('screen-connect');
}

function handleLogout() {
    state.isLoggedIn = false;
    saveStateToStorage();
    showToast("Anda telah keluar akun.");
    navigateTo('screen-login');
}

// --- 4. Couple Connect Logics ---
function copyMyCode() {
    navigator.clipboard.writeText("TOG-8742");
    showToast("Kode unik disalin ke clipboard!");
}

function handleCoupleConnect(event) {
    event.preventDefault();
    const partnerName = document.getElementById("partner-name").value;
    const partnerCode = document.getElementById("partner-code").value;
    const annivDate = document.getElementById("anniversary-date").value;
    
    if (partnerName && partnerCode && annivDate) {
        state.partner.name = partnerName;
        state.partner.code = partnerCode;
        state.anniversaryDate = annivDate;
        state.isConnected = true;
        
        saveStateToStorage();
        updateProfileLabels();
        
        // Show Success Modal
        const modal = document.getElementById("connect-success-modal");
        modal.classList.add("active");
        
        triggerConfetti("confetti-canvas-connect");
    }
}

function goToDashboard() {
    const modal = document.getElementById("connect-success-modal");
    modal.classList.remove("active");
    goToDashboardDirectly();
}

function goToDashboardDirectly() {
    navigateTo('screen-home');
    toggleBottomNav('screen-home');
    
    // Set notification badge for chat on dashboard entry (simulates pending chat message)
    setTimeout(() => {
        const badge = document.getElementById("chat-nav-badge-count");
        if (badge) {
            badge.textContent = "1";
            badge.classList.remove("hidden");
        }
    }, 3000);
}

// --- 5. Dashboard / Beranda logic ---
function selectMood(emoji, label) {
    state.userMood = emoji;
    saveStateToStorage();
    
    // Highlight mood button
    document.querySelectorAll(".mood-btn").forEach(btn => {
        if (btn.querySelector(".emoji").textContent === emoji) {
            btn.classList.add("selected");
        } else {
            btn.classList.remove("selected");
        }
    });
    
    showToast(`Mood Anda diubah ke: ${emoji} ${label}`, "success");
    
    // Insert to Weekly Mood log state
    const todayStr = new Date().toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' });
    // Append or edit history
    renderMoodTracker();
}

// --- 6. Chat Realtime Simulation Logics ---
let activeReplyTarget = null;
let typingTimeout = null;

function renderChatMessages() {
    const container = document.getElementById("chat-messages");
    container.innerHTML = "";
    
    state.chatMessages.forEach(msg => {
        const bubble = document.createElement("div");
        bubble.className = `message-bubble ${msg.sender === 'user' ? 'outgoing' : 'incoming'}`;
        bubble.id = `chat-msg-${msg.id}`;
        
        // Context menu listener (Right click or double click)
        bubble.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            showChatBubbleContextMenu(msg.id, e.clientX, e.clientY);
        });
        bubble.addEventListener('dblclick', () => {
            setChatReplyTarget(msg.id);
        });
        
        // Reply references
        if (msg.replyTo) {
            const refMsg = state.chatMessages.find(m => m.id === msg.replyTo);
            if (refMsg) {
                const refBox = document.createElement("div");
                refBox.className = "reply-ref-box";
                refBox.innerHTML = `
                    <span class="sender">${refMsg.sender === 'user' ? 'Kamu' : state.partner.name}</span>
                    <span class="text">${refMsg.text || '🎙️ Pesan Suara'}</span>
                `;
                bubble.appendChild(refBox);
            }
        }
        
        // Message Content types
        if (msg.type === "sticker") {
            bubble.classList.add("sticker-bubble");
            const sticker = document.createElement("div");
            sticker.className = "sticker-graphic";
            sticker.textContent = getStickerEmoji(msg.text);
            bubble.appendChild(sticker);
        } else if (msg.type === "voice") {
            const voice = document.createElement("div");
            voice.className = "voice-note-bubble";
            voice.innerHTML = `
                <span class="voice-play-btn" onclick="playMockVoice(this)">▶️</span>
                <div class="voice-wave">
                    <span class="wave-bar" style="height: 6px;"></span>
                    <span class="wave-bar" style="height: 12px;"></span>
                    <span class="wave-bar" style="height: 8px;"></span>
                    <span class="wave-bar" style="height: 10px;"></span>
                    <span class="wave-bar" style="height: 4px;"></span>
                    <span class="wave-bar" style="height: 8px;"></span>
                </div>
                <span>${msg.text}</span>
            `;
            bubble.appendChild(voice);
        } else {
            const textSpan = document.createElement("span");
            textSpan.className = "msg-text-content";
            textSpan.textContent = msg.text;
            bubble.appendChild(textSpan);
        }
        
        // Time & checkmarks
        const meta = document.createElement("div");
        meta.className = "msg-meta-row";
        meta.innerHTML = `
            <span>${msg.time}</span>
            ${msg.sender === 'user' ? '<span class="msg-check">✓✓</span>' : ''}
        `;
        bubble.appendChild(meta);
        
        container.appendChild(bubble);
    });
    
    // Auto scroll bottom
    container.scrollTop = container.scrollHeight;
}

function sendChatMessage() {
    const input = document.getElementById("chat-message-input");
    const text = input.value.trim();
    if (!text) return;
    
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    const newMsg = {
        id: Date.now(),
        sender: "user",
        text: text,
        time: timeStr,
        type: "text",
        replyTo: activeReplyTarget ? activeReplyTarget.id : null
    };
    
    state.chatMessages.push(newMsg);
    saveStateToStorage();
    renderChatMessages();
    
    input.value = "";
    cancelReply();
    
    // Trigger Simulated Partner Reply
    triggerPartnerTypingAndReply(text);
}

function handleChatTyping() {
    const input = document.getElementById("chat-message-input");
    const sendBtn = document.getElementById("btn-chat-send");
    const voiceBtn = document.getElementById("btn-chat-voice");
    
    if (input.value.trim().length > 0) {
        sendBtn.classList.remove("hidden");
        voiceBtn.classList.add("hidden");
    } else {
        sendBtn.classList.add("hidden");
        voiceBtn.classList.remove("hidden");
    }
}

// Simulated Partner responses logic
function triggerPartnerTypingAndReply(userMessage) {
    const statusText = document.getElementById("chat-partner-status");
    
    // Delay 1.5s then show "Sedang mengetik..."
    setTimeout(() => {
        statusText.textContent = "Sedang mengetik...";
        statusText.style.color = "var(--color-primary)";
        
        // Render typing bubble
        showTypingIndicator(true);
        
        // Delay another 1.5s then send partner message
        setTimeout(() => {
            statusText.textContent = "Online";
            statusText.style.color = "var(--color-text-muted)";
            showTypingIndicator(false);
            
            let response = "Iya sayang, aku selalu di sini buat kamu. ❤️";
            const lowerText = userMessage.toLowerCase();
            
            if (lowerText.includes("halo") || lowerText.includes("hai")) {
                response = "Hai juga cintaku! 🥰";
            } else if (lowerText.includes("kangen") || lowerText.includes("rindu")) {
                response = "Aku juga kangen banget sama kamu! Pengen cepet ketemu 🥺❤️";
            } else if (lowerText.includes("makan") || lowerText.includes("laper")) {
                response = "Kamu udah makan belum? Jangan telat makan ya nanti sakit!";
            } else if (lowerText.includes("sayang") || lowerText.includes("cinta")) {
                response = "Love you more than anything in this world! 💕💍";
            } else if (lowerText.includes("marah") || lowerText.includes("kesal")) {
                response = "Maafin aku ya kalau bikin kesel... Aku sayang banget sama kamu 🙏❤️";
            }
            
            const now = new Date();
            const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
            
            state.chatMessages.push({
                id: Date.now() + 1,
                sender: "partner",
                text: response,
                time: timeStr,
                type: "text"
            });
            
            saveStateToStorage();
            renderChatMessages();
            
            // Play sound effect
            showToast(`Pesan baru dari ${state.partner.name}!`);
        }, 1500);
        
    }, 1200);
}

function showTypingIndicator(show) {
    const container = document.getElementById("chat-messages");
    const existing = document.getElementById("chat-typing-indicator");
    
    if (show && !existing) {
        const bubble = document.createElement("div");
        bubble.className = "message-bubble incoming typing-bubble";
        bubble.id = "chat-typing-indicator";
        bubble.innerHTML = `
            <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
        `;
        container.appendChild(bubble);
        container.scrollTop = container.scrollHeight;
    } else if (!show && existing) {
        existing.remove();
    }
}

// Emoji picker insert
function toggleEmojiPicker(forceState) {
    const panel = document.getElementById("emoji-picker-panel");
    const stPanel = document.getElementById("sticker-picker-panel");
    stPanel.classList.remove("active");
    
    if (forceState !== undefined) {
        if (forceState) panel.classList.add("active");
        else panel.classList.remove("active");
    } else {
        panel.classList.toggle("active");
    }
}

function insertEmoji(emoji) {
    const input = document.getElementById("chat-message-input");
    input.value += emoji;
    handleChatTyping();
    toggleEmojiPicker(false);
}

// Sticker picker insert
function toggleStickerPicker(forceState) {
    const panel = document.getElementById("sticker-picker-panel");
    const emPanel = document.getElementById("emoji-picker-panel");
    emPanel.classList.remove("active");
    
    if (forceState !== undefined) {
        if (forceState) panel.classList.add("active");
        else panel.classList.remove("active");
    } else {
        panel.classList.toggle("active");
    }
}

function sendSticker(stickerType) {
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    state.chatMessages.push({
        id: Date.now(),
        sender: "user",
        text: stickerType,
        time: timeStr,
        type: "sticker"
    });
    
    saveStateToStorage();
    renderChatMessages();
    toggleStickerPicker(false);
    
    // Partner responds to sticker
    setTimeout(() => {
        showTypingIndicator(true);
        setTimeout(() => {
            showTypingIndicator(false);
            state.chatMessages.push({
                id: Date.now(),
                sender: "partner",
                text: "Lucu banget stikernya ih! Gemes 😂❤️",
                time: timeStr,
                type: "text"
            });
            saveStateToStorage();
            renderChatMessages();
        }, 1500);
    }, 1000);
}

function getStickerEmoji(type) {
    const mapping = {
        'sticker_cuddle': "🤗 Cuddle Tight!",
        'sticker_love': "❤️ Love You More",
        'sticker_miss': "🥺 So Much Miss",
        'sticker_sorry': "🙏 Please Forgive",
        'sticker_celebrate': "🎉 Celebration!",
        'sticker_hug': "🧸 Big Bear Hug"
    };
    return mapping[type] || "✨ Sticker";
}

// Voice Note Simulation
function simulateVoiceNote() {
    showToast("Merekam suara... (Simulasi)", "info");
    const voiceBtn = document.getElementById("btn-chat-voice");
    voiceBtn.textContent = "🔴";
    
    setTimeout(() => {
        voiceBtn.textContent = "🎤";
        const now = new Date();
        const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        state.chatMessages.push({
            id: Date.now(),
            sender: "user",
            text: "0:04",
            time: timeStr,
            type: "voice"
        });
        
        saveStateToStorage();
        renderChatMessages();
        showToast("Voice note dikirim!", "success");
    }, 3000);
}

function playMockVoice(btnElement) {
    if (btnElement.textContent === "▶️") {
        btnElement.textContent = "⏸️";
        // Play simple audio synth beep
        playSynthFrequency(440, 200);
        setTimeout(() => {
            btnElement.textContent = "▶️";
        }, 4000);
    } else {
        btnElement.textContent = "▶️";
    }
}

// Reply Message context action
function setChatReplyTarget(msgId) {
    const msg = state.chatMessages.find(m => m.id === msgId);
    if (!msg) return;
    
    activeReplyTarget = msg;
    const preview = document.getElementById("chat-reply-preview");
    const sender = document.getElementById("reply-preview-sender");
    const text = document.getElementById("reply-preview-text");
    
    sender.textContent = msg.sender === 'user' ? 'Kamu' : state.partner.name;
    text.textContent = msg.text || "🎙️ Pesan Suara / Stiker";
    preview.classList.add("active");
    
    document.getElementById("chat-message-input").focus();
}

function cancelReply() {
    activeReplyTarget = null;
    document.getElementById("chat-reply-preview").classList.remove("active");
}

// Delete message context menu
function showChatBubbleContextMenu(msgId, x, y) {
    // Remove old context menu if exists
    const old = document.getElementById("bubble-context-menu");
    if (old) old.remove();
    
    const menu = document.createElement("div");
    menu.id = "bubble-context-menu";
    menu.className = "bubble-context-menu";
    menu.style.left = `${Math.min(x, 240)}px`;
    menu.style.top = `${Math.min(y, 700)}px`;
    
    menu.innerHTML = `
        <button class="btn btn-text" style="font-size: 0.78rem; text-align: left; padding: 6px 12px; width: 100%; color: var(--color-text-main);" onclick="setChatReplyTarget(${msgId}); removeContextMenu();">💬 Balas Pesan</button>
        <button class="btn btn-text text-danger" style="font-size: 0.78rem; text-align: left; padding: 6px 12px; width: 100%;" onclick="deleteChatMessage(${msgId}); removeContextMenu();">🗑️ Hapus Pesan</button>
    `;
    
    document.querySelector(".phone-frame").appendChild(menu);
    
    // Click outside to close
    setTimeout(() => {
        document.addEventListener('click', function closeMenu(e) {
            menu.remove();
            document.removeEventListener('click', closeMenu);
        });
    }, 100);
}

function removeContextMenu() {
    const m = document.getElementById("bubble-context-menu");
    if (m) m.remove();
}

function deleteChatMessage(msgId) {
    state.chatMessages = state.chatMessages.filter(m => m.id !== msgId);
    saveStateToStorage();
    renderChatMessages();
    showToast("Pesan dihapus!");
}

// Chat Search & filters
function searchChat() {
    toggleChatSearch(true);
}

function toggleChatSearch(show) {
    const bar = document.getElementById("chat-search-bar");
    if (show) {
        bar.style.display = "flex";
        document.getElementById("chat-search-input").focus();
    } else {
        bar.style.display = "none";
        document.getElementById("chat-search-input").value = "";
        renderChatMessages(); // restore view
    }
}

function filterChatMessages() {
    const query = document.getElementById("chat-search-input").value.toLowerCase();
    if (!query) {
        renderChatMessages();
        return;
    }
    
    const container = document.getElementById("chat-messages");
    container.innerHTML = "";
    
    state.chatMessages.forEach(msg => {
        if (msg.text && msg.text.toLowerCase().includes(query)) {
            const bubble = document.createElement("div");
            bubble.className = `message-bubble ${msg.sender === 'user' ? 'outgoing' : 'incoming'}`;
            
            // Highlight text match
            const highlightedText = msg.text.replace(new RegExp(query, 'gi'), (match) => `<span class="chat-highlight">${match}</span>`);
            
            bubble.innerHTML = `
                <span class="msg-text-content">${highlightedText}</span>
                <div class="msg-meta-row">
                    <span>${msg.time}</span>
                </div>
            `;
            container.appendChild(bubble);
        }
    });
}

// --- 7. Daily Question💌 ---
function submitDailyQuestionAnswer() {
    const textarea = document.getElementById("dq-input-textarea");
    const answer = textarea.value.trim();
    if (!answer) return;
    
    state.dailyQuestion.userAnswered = true;
    state.dailyQuestion.userAnswer = answer;
    
    state.xpPoints += 20; // Level XP boost
    saveStateToStorage();
    
    showToast("Jawaban dikirim! +20 Poin Hubungan!", "success");
    
    // Render answers
    renderDailyQuestionScreen();
    // Update relationship progress
    updateXPLevel();
}

function renderDailyQuestionScreen() {
    const userBox = document.getElementById("dq-user-answered-box");
    const partnerBox = document.getElementById("dq-partner-answered-box");
    const overlay = document.getElementById("dq-partner-locked-overlay");
    const formArea = document.getElementById("dq-input-area-form");
    const userTxt = document.getElementById("dq-user-ans-text");
    
    if (state.dailyQuestion.userAnswered) {
        userTxt.textContent = state.dailyQuestion.userAnswer;
        overlay.style.display = "none"; // Unlock partner answer
        partnerBox.classList.remove("locked");
        formArea.style.display = "none"; // Hide input
    } else {
        userTxt.textContent = "Belum menjawab";
        overlay.style.display = "flex";
        partnerBox.classList.add("locked");
        formArea.style.display = "flex";
    }
}

// Load daily question screen init
document.getElementById("screen-daily-question").addEventListener("click", () => {
    renderDailyQuestionScreen();
});

// --- 8. Mood Tracker Charts & Grid ---
function renderMoodTracker() {
    // Generate calendar
    const calendar = document.getElementById("mood-calendar-grid");
    calendar.innerHTML = "";
    
    // Days labels
    const daysName = ['S', 'S', 'R', 'K', 'J', 'S', 'M'];
    daysName.forEach(d => {
        const h = document.createElement("strong");
        h.textContent = d;
        h.style.fontSize = "0.75rem";
        calendar.appendChild(h);
    });
    
    // Fill 28 days mockup
    const moods = ['😊', '😍', '🥺', '😢', '😡', '😴', ''];
    for (let i = 1; i <= 28; i++) {
        const cell = document.createElement("div");
        cell.className = `cal-day-cell ${i === 16 ? 'active' : ''}`;
        
        let moodEmoji = "";
        if (i % 4 === 0) moodEmoji = moods[0];
        else if (i % 6 === 0) moodEmoji = moods[1];
        else if (i % 7 === 0) moodEmoji = moods[2];
        else if (i % 15 === 0) moodEmoji = moods[5];
        
        if (i === 16 && state.userMood) {
            moodEmoji = state.userMood; // User selected today mood
        }
        
        cell.innerHTML = `
            <span class="num">${i}</span>
            <span class="emoji">${moodEmoji}</span>
        `;
        calendar.appendChild(cell);
    }
    
    // Generate history list
    const hist = document.getElementById("mood-history-container");
    hist.innerHTML = "";
    
    const logs = [
        { name: "Hari ini", by: "Kamu", mood: state.userMood || "😊", label: "Bahagia", time: "12:00" },
        { name: "Hari ini", by: state.partner.name, mood: "😍", label: "Jatuh cinta", time: "09:15" },
        { name: "Kemarin", by: "Kamu", mood: "🥺", label: "Rindu", time: "18:40" },
        { name: "Kemarin", by: state.partner.name, mood: "😴", label: "Lelah", time: "21:10" }
    ];
    
    logs.forEach(log => {
        if (!log.mood) return;
        const item = document.createElement("div");
        item.className = "mood-hist-item";
        item.innerHTML = `
            <div class="mood-hist-left">
                <span class="mood-hist-emoji">${log.mood}</span>
                <div class="mood-hist-info">
                    <span class="mood-hist-name">${log.label}</span>
                    <span class="mood-hist-date">${log.name} • ${log.time}</span>
                </div>
            </div>
            <span class="mood-hist-by">${log.by}</span>
        `;
        hist.appendChild(item);
    });
}

// --- 9. Date Planner Logics ---
function renderDatePlanner() {
    const upcomingList = document.getElementById("upcoming-dates-list");
    const pastList = document.getElementById("past-dates-list");
    
    upcomingList.innerHTML = "";
    pastList.innerHTML = "";
    
    if (state.dates.length === 0) {
        upcomingList.innerHTML = "<p class='empty-lbl'>Belum ada rencana kencan mendatang.</p>";
        pastList.innerHTML = "<p class='empty-lbl'>Belum ada kencan yang dilalui.</p>";
        return;
    }
    
    state.dates.forEach(date => {
        const card = document.createElement("div");
        card.className = "card date-card";
        
        // Color coding based on category
        const cat = date.category.toLowerCase();
        if (cat.includes("nonton")) card.classList.add("nonton");
        else if (cat.includes("jalan")) card.classList.add("jalan");
        else if (cat.includes("liburan")) card.classList.add("liburan");
        
        const datetimeStr = new Date(date.time).toLocaleString('id-ID', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
        
        card.innerHTML = `
            <div class="date-card-header">
                <span class="date-card-title">${date.title}</span>
                <span class="date-card-category">${date.category}</span>
            </div>
            <div class="date-card-info">
                <div class="date-info-item">🕒 <span>${datetimeStr}</span></div>
                <div class="date-info-item">📍 <span>${date.location}</span></div>
            </div>
            ${date.notes ? `<p class="date-card-notes">${date.notes}</p>` : ''}
            <button class="btn-delete-date" onclick="deleteDate(${date.id})">Hapus Rencana 🗑️</button>
        `;
        
        const dateObj = new Date(date.time);
        const today = new Date();
        
        if (dateObj >= today) {
            upcomingList.appendChild(card);
        } else {
            pastList.appendChild(card);
        }
    });
}

function showAddDateModal(show) {
    const modal = document.getElementById("add-date-modal");
    if (show) {
        modal.classList.add("active");
        
        // Auto set next Saturday 19:00 as default date planner datetime
        const dateInput = document.getElementById("date-time");
        const nextSat = new Date();
        nextSat.setDate(nextSat.getDate() + (6 - nextSat.getDay()));
        nextSat.setHours(19, 0, 0, 0);
        
        // format to string: YYYY-MM-DDThh:mm
        const tzoffset = (new Date()).getTimezoneOffset() * 60000; 
        const localISOTime = (new Date(nextSat - tzoffset)).toISOString().slice(0, 16);
        dateInput.value = localISOTime;
    } else {
        modal.classList.remove("active");
        document.getElementById("form-add-date").reset();
    }
}

function handleAddDateSubmit(event) {
    event.preventDefault();
    const title = document.getElementById("date-title").value;
    const category = document.getElementById("date-category").value;
    const time = document.getElementById("date-time").value;
    const location = document.getElementById("date-location").value;
    const notes = document.getElementById("date-notes").value;
    const reminder = document.getElementById("date-reminder").checked;
    
    const newDate = {
        id: Date.now(),
        title, category, time, location, notes, reminder
    };
    
    state.dates.push(newDate);
    saveStateToStorage();
    renderDatePlanner();
    showAddDateModal(false);
    showToast("Jadwal kencan baru berhasil disimpan!", "success");
}

function deleteDate(id) {
    state.dates = state.dates.filter(d => d.id !== id);
    saveStateToStorage();
    renderDatePlanner();
    showToast("Rencana kencan telah dihapus!");
}

// --- 10. Love Gallery Logics ---
let currentSlideshowIndex = 0;
let slideshowTimer = null;
let activeGalleryCategory = "Semua";

function renderGallery() {
    const grid = document.getElementById("gallery-photo-grid");
    grid.innerHTML = "";
    
    let filtered = state.gallery;
    if (activeGalleryCategory !== "Semua") {
        filtered = state.gallery.filter(g => g.category === activeGalleryCategory);
    }
    
    if (filtered.length === 0) {
        grid.innerHTML = "<p class='empty-lbl' style='grid-column: span 2;'>Belum ada foto dalam kategori ini.</p>";
        return;
    }
    
    filtered.forEach(photo => {
        const item = document.createElement("div");
        item.className = "gallery-item";
        item.addEventListener("click", () => openFullscreenImage(photo.url, photo.caption));
        item.innerHTML = `
            <img src="${photo.url}" alt="${photo.title}">
            <div class="gallery-item-info">
                <span class="gallery-item-title">${photo.title}</span>
                <div class="gallery-item-meta">
                    <span>${photo.category}</span>
                    <span>${photo.date}</span>
                </div>
            </div>
        `;
        grid.appendChild(item);
    });
}

function filterGallery(category, btnElement) {
    activeGalleryCategory = category;
    
    document.querySelectorAll(".category-pill").forEach(el => el.classList.remove("active"));
    btnElement.classList.add("active");
    
    renderGallery();
}

function triggerGalleryUpload() {
    document.getElementById("gallery-file-input").click();
}

function handleGalleryUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const base64Url = e.target.result;
        
        // Pop dialog input metadata
        const title = prompt("Masukkan Judul Foto:");
        if (!title) return;
        const caption = prompt("Masukkan Caption Momen:");
        const category = prompt("Kategori (First Meet, First Date, Anniversary, Liburan, Momen Lucu):") || "Liburan";
        
        const now = new Date().toISOString().split('T')[0];
        
        const newPhoto = {
            id: Date.now(),
            title,
            caption: caption || "Momen spesial bersama pasangan.",
            category,
            url: base64Url,
            date: now
        };
        
        state.gallery.unshift(newPhoto);
        saveStateToStorage();
        renderGallery();
        showToast("Foto berhasil diunggah ke galeri cinta!", "success");
    };
    reader.readAsDataURL(file);
}

// Fullscreen photo overlay
function openFullscreenImage(url, caption) {
    const modal = document.getElementById("gallery-fullscreen-modal");
    const img = document.getElementById("fullscreen-view-img");
    const cap = document.getElementById("fullscreen-view-caption");
    
    img.src = url;
    cap.textContent = caption;
    modal.classList.add("active");
}

function closeFullscreenImage() {
    document.getElementById("gallery-fullscreen-modal").classList.remove("active");
}

// Automated Slideshow Loop
function startSlideshowLoop() {
    if (slideshowTimer) clearInterval(slideshowTimer);
    
    updateSlideshowCard();
    slideshowTimer = setInterval(nextSlideShow, 5000);
}

function updateSlideshowCard() {
    if (state.gallery.length === 0) {
        document.getElementById("slideshow-img").src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200'><rect width='100%' height='100%' fill='#eee'/><text x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle'>Belum ada foto</text></svg>";
        document.getElementById("slideshow-caption").textContent = "Unggah foto kenangan pertamamu!";
        document.getElementById("slideshow-indicator").textContent = "0 / 0";
        return;
    }
    
    if (currentSlideshowIndex >= state.gallery.length) {
        currentSlideshowIndex = 0;
    }
    
    const photo = state.gallery[currentSlideshowIndex];
    document.getElementById("slideshow-img").src = photo.url;
    document.getElementById("slideshow-caption").textContent = photo.title;
    document.getElementById("slideshow-indicator").textContent = `${currentSlideshowIndex + 1} / ${state.gallery.length}`;
}

function nextSlideShow() {
    if (state.gallery.length > 0) {
        currentSlideshowIndex = (currentSlideshowIndex + 1) % state.gallery.length;
        updateSlideshowCard();
    }
}

function prevSlideShow() {
    if (state.gallery.length > 0) {
        currentSlideshowIndex = (currentSlideshowIndex - 1 + state.gallery.length) % state.gallery.length;
        updateSlideshowCard();
    }
}

// --- 11. Memory Timeline Logics ---
function renderTimeline() {
    const container = document.getElementById("timeline-container");
    container.innerHTML = "";
    
    // Sort timeline chronological
    const sorted = [...state.timeline].sort((a,b) => new Date(a.date) - new Date(b.date));
    
    sorted.forEach(node => {
        const item = document.createElement("div");
        item.className = "timeline-node";
        
        const dateStr = formatDateIndo(node.date);
        
        item.innerHTML = `
            <div class="timeline-node-icon">${node.icon || '📅'}</div>
            <div class="timeline-node-date">${dateStr}</div>
            <div class="timeline-node-content">
                <h4>${node.title}</h4>
                <p>${node.desc}</p>
                <button class="btn-delete-date" style="margin-top: 5px; font-size: 0.65rem;" onclick="deleteTimelineMilestone(${node.id})">Hapus 🗑️</button>
            </div>
        `;
        container.appendChild(item);
    });
}

function showAddTimelineModal(show) {
    const modal = document.getElementById("add-timeline-modal");
    if (show) {
        modal.classList.add("active");
    } else {
        modal.classList.remove("active");
        document.getElementById("form-add-timeline").reset();
    }
}

function handleAddTimelineSubmit(event) {
    event.preventDefault();
    const title = document.getElementById("timeline-title").value;
    const date = document.getElementById("timeline-date").value;
    const desc = document.getElementById("timeline-desc").value;
    const icon = document.getElementById("timeline-icon").value;
    
    const newNode = {
        id: Date.now(),
        title, date, desc, icon
    };
    
    state.timeline.push(newNode);
    saveStateToStorage();
    renderTimeline();
    showAddTimelineModal(false);
    showToast("Milestone hubungan baru berhasil ditambahkan!", "success");
}

function deleteTimelineMilestone(id) {
    state.timeline = state.timeline.filter(t => t.id !== id);
    saveStateToStorage();
    renderTimeline();
    showToast("Milestone telah dihapus.");
}

// --- 12. Shared Notes & Wishlists Logics ---
let activeNotesTab = "notes"; // default notes list

function renderNotes() {
    const grid = document.getElementById("notes-grid-items");
    grid.innerHTML = "";
    
    const filtered = state.notes.filter(n => n.type === activeNotesTab);
    
    if (filtered.length === 0) {
        grid.innerHTML = `<p class='empty-lbl' style='grid-column: span 2;'>Belum ada ${activeNotesTab === 'notes' ? 'catatan' : 'wishlist'} bersama.</p>`;
        return;
    }
    
    filtered.forEach(note => {
        const item = document.createElement("div");
        item.className = `note-item-card ${note.type === 'wishlist' ? 'wishlist-type' : ''}`;
        
        let contentHTML = "";
        if (note.isChecklist) {
            contentHTML = `<div class="note-item-content">`;
            note.items.forEach((chk, i) => {
                contentHTML += `
                    <div class="note-checklist-row ${chk.checked ? 'checked' : ''}" onclick="toggleChecklistItem(${note.id}, ${i}); event.stopPropagation();">
                        <span class="note-chk-box">${chk.checked ? '☑️' : '⬜'}</span>
                        <span>${chk.text}</span>
                    </div>
                `;
            });
            contentHTML += `</div>`;
        } else {
            contentHTML = `<p class="note-item-content">${note.content.replace(/\n/g, '<br>')}</p>`;
        }
        
        item.innerHTML = `
            <div onclick="openEditNote(${note.id})">
                <h4>${note.title}</h4>
                ${contentHTML}
            </div>
            <div class="note-item-footer">
                <span>📝 Bersama</span>
                <button class="btn-delete-note" onclick="deleteNote(${note.id}); event.stopPropagation();">Hapus 🗑</button>
            </div>
        `;
        grid.appendChild(item);
    });
}

function switchNotesTab(tab) {
    activeNotesTab = tab;
    document.getElementById("tab-notes-list").className = tab === 'notes' ? 'tab-btn active' : 'tab-btn';
    document.getElementById("tab-wishlist-list").className = tab === 'wishlist' ? 'tab-btn active' : 'tab-btn';
    renderNotes();
}

function showAddNoteModal(show) {
    const modal = document.getElementById("add-note-modal");
    if (show) {
        modal.classList.add("active");
        document.getElementById("note-modal-title").textContent = "Tambah Catatan";
        document.getElementById("note-category-type").value = activeNotesTab;
    } else {
        modal.classList.remove("active");
        document.getElementById("form-add-note").reset();
        document.getElementById("note-edit-id").value = "";
    }
}

function toggleNoteChecklistMode() {
    const check = document.getElementById("note-is-checklist").checked;
    const textarea = document.getElementById("note-content");
    if (check) {
        textarea.placeholder = "Tulis list item. Pisahkan baris tiap item.\nContoh:\nBeli cokelat\nNonton sunset\nSewa tenda";
    } else {
        textarea.placeholder = "Tulis isi catatan di sini...";
    }
}

function handleNoteSubmit(event) {
    event.preventDefault();
    const id = document.getElementById("note-edit-id").value;
    const title = document.getElementById("note-title").value;
    const content = document.getElementById("note-content").value;
    const isChecklist = document.getElementById("note-is-checklist").checked;
    const type = document.getElementById("note-category-type").value;
    
    let checklistItems = [];
    if (isChecklist) {
        checklistItems = content.split('\n').filter(l => l.trim() !== "").map(text => {
            return { text: text.trim(), checked: false };
        });
    }
    
    if (id) {
        // Edit existing
        const note = state.notes.find(n => n.id === parseInt(id));
        if (note) {
            note.title = title;
            note.content = content;
            note.isChecklist = isChecklist;
            note.type = type;
            if (isChecklist) note.items = checklistItems;
        }
        showToast("Catatan diperbarui!", "success");
    } else {
        // Create new
        const newNote = {
            id: Date.now(),
            title, content, isChecklist, type,
            items: checklistItems
        };
        state.notes.unshift(newNote);
        showToast("Catatan baru disimpan!", "success");
    }
    
    saveStateToStorage();
    renderNotes();
    showAddNoteModal(false);
}

function openEditNote(id) {
    const note = state.notes.find(n => n.id === id);
    if (!note) return;
    
    showAddNoteModal(true);
    document.getElementById("note-modal-title").textContent = "Ubah Catatan";
    document.getElementById("note-edit-id").value = note.id;
    document.getElementById("note-title").value = note.title;
    
    if (note.isChecklist) {
        document.getElementById("note-is-checklist").checked = true;
        document.getElementById("note-content").value = note.items.map(i => i.text).join('\n');
    } else {
        document.getElementById("note-is-checklist").checked = false;
        document.getElementById("note-content").value = note.content;
    }
    document.getElementById("note-category-type").value = note.type;
}

function toggleChecklistItem(noteId, index) {
    const note = state.notes.find(n => n.id === noteId);
    if (note && note.items[index]) {
        note.items[index].checked = !note.items[index].checked;
        saveStateToStorage();
        renderNotes();
    }
}

function deleteNote(id) {
    state.notes = state.notes.filter(n => n.id !== id);
    saveStateToStorage();
    renderNotes();
    showToast("Catatan dihapus.");
}

// --- 13. Relationship Level XP progress ---
function updateXPLevel() {
    const progressFill = document.getElementById("rel-level-progress");
    const ptsText = document.getElementById("rel-level-pts");
    const badge = document.getElementById("rel-level-badge");
    const statLevel = document.getElementById("profile-stat-level");
    
    let level = 1;
    let title = "Kenalan";
    let maxPts = 100;
    let relativeXP = state.xpPoints;
    
    if (state.xpPoints >= 300) {
        level = 5;
        title = "Forever Love";
        maxPts = 500;
        relativeXP = state.xpPoints - 300;
    } else if (state.xpPoints >= 200) {
        level = 4;
        title = "Soulmate";
        maxPts = 300;
        relativeXP = state.xpPoints - 200;
    } else if (state.xpPoints >= 100) {
        level = 3;
        title = "Pasangan Romantis";
        maxPts = 200;
        relativeXP = state.xpPoints - 100;
    } else if (state.xpPoints >= 50) {
        level = 2;
        title = "Dekat";
        maxPts = 100;
        relativeXP = state.xpPoints - 50;
    }
    
    const percentage = Math.min(100, Math.floor((relativeXP / maxPts) * 100));
    
    if (progressFill) progressFill.style.width = `${percentage}%`;
    if (ptsText) ptsText.textContent = `${relativeXP} / ${maxPts} Poin`;
    
    const lvlText = `Level ${level} - ${title}`;
    if (badge) badge.textContent = lvlText;
    if (statLevel) statLevel.textContent = `Lv. ${level}`;
}

// Load init XP level
updateXPLevel();

// --- 14. Love Rescue Mode calms things ---
function enterLoveRescueMode() {
    toggleBottomNav('screen-love-rescue');
    
    // Auto load gallery images for background slideshow
    renderRescueSlideshow();
    
    // Play relaxing frequency music automatically
    startCalmingMusic();
}

function renderRescueSlideshow() {
    const imgEl = document.getElementById("rescue-slide-img");
    const capEl = document.getElementById("rescue-slide-caption");
    
    if (state.gallery.length === 0) {
        imgEl.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200'><rect width='100%' height='100%' fill='%231E1B4B'/><text x='50%25' y='50%25' fill='white' text-anchor='middle'>Togetherly ❤️</text></svg>";
        capEl.textContent = "Ingat momen indah yang telah dilalui bersama.";
        return;
    }
    
    let index = 0;
    const transitionSlide = () => {
        if (screenHistory[screenHistory.length - 1] !== 'screen-love-rescue') return; // Stop if left page
        
        const photo = state.gallery[index];
        imgEl.style.opacity = 0;
        
        setTimeout(() => {
            imgEl.src = photo.url;
            capEl.textContent = photo.caption;
            imgEl.style.opacity = 1;
            index = (index + 1) % state.gallery.length;
        }, 1000);
    };
    
    transitionSlide();
    // loop slide every 6 seconds
    setInterval(transitionSlide, 6000);
    
    // Update days & anniversary dates
    document.getElementById("rescue-days-count").textContent = `${Math.floor((new Date() - new Date(state.anniversaryDate)) / (1000 * 3600 * 24))} Hari`;
    document.getElementById("rescue-anniversary-date").textContent = formatDateIndo(state.anniversaryDate);
}

// Synthesizer Web Audio API for soft lullaby ambient loop
function startCalmingMusic() {
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        
        isMusicPlaying = true;
        document.getElementById("btn-toggle-music").textContent = "⏸️";
        document.getElementById("music-status-txt").textContent = "Memutar musik relaksasi...";
        
        const melody = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 523.25]; // C Major Pentatonic scales
        let i = 0;
        
        const playNextNote = () => {
            if (!isMusicPlaying || !audioCtx) return;
            
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            osc.type = 'sine'; // Soft sine wave
            // Select random pentatonic soothing notes
            const randomNote = melody[Math.floor(Math.random() * melody.length)];
            osc.frequency.setValueAtTime(randomNote, audioCtx.currentTime);
            
            gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.12, audioCtx.currentTime + 0.5); // Slow attack
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 3.0); // Very slow decay release
            
            osc.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            osc.start(audioCtx.currentTime);
            osc.stop(audioCtx.currentTime + 3.5);
            
            // Schedule next note randomly between 2 and 4 seconds
            synthInterval = setTimeout(playNextNote, 2000 + Math.random() * 2000);
        };
        
        playNextNote();
    } catch(e) {
        console.error("Audio Context not supported in this browser sandbox state", e);
    }
}

function stopCalmingMusic() {
    isMusicPlaying = false;
    if (synthInterval) clearTimeout(synthInterval);
    document.getElementById("btn-toggle-music").textContent = "▶️";
    document.getElementById("music-status-txt").textContent = "Musik dihentikan.";
}

function toggleCalmingMusic() {
    if (isMusicPlaying) {
        stopCalmingMusic();
    } else {
        startCalmingMusic();
    }
}

function exitLoveRescueMode() {
    stopCalmingMusic();
    navigateTo('screen-home');
}

// Helper tone sound generator for clicks/voice notes
function playSynthFrequency(freq, durationMs) {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        osc.frequency.value = freq;
        gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs/1000);
        
        osc.start();
        osc.stop(ctx.currentTime + durationMs/1000);
    } catch(e) {}
}

// --- 15. Couple Games Logics ---
let currentQuizQuestionIndex = 0;
let userSecretAnswer = "";
let partnerScore = 0;
let userScore = 0;

const QUIZ_QUESTIONS = [
    { q: "Apa makanan kesukaan pasanganmu?", opts: ["Nasi Goreng", "Sate Ayam", "Bakso", "Pasta / Spaghetti"], correct: "A" },
    { q: "Di mana lokasi liburan impian pasanganmu?", opts: ["Pantai Tropis (Bali)", "Pegunungan Dingin", "Kota Bersejarah (Eropa)", "Wisata Kuliner Jepang"], correct: "C" },
    { q: "Apa genre film favorit pasanganmu?", opts: ["Romantis Komedi", "Horor / Thriller", "Action / Marvel", "Fiksi Ilmiah / Sci-Fi"], correct: "A" }
];

function renderGamesScoreboard() {
    document.getElementById("games-user-score").textContent = state.quizScore.user;
    document.getElementById("games-partner-score").textContent = state.quizScore.partner;
    
    // calculate compatibility
    const total = state.quizScore.user + state.quizScore.partner;
    let pct = 0;
    let badgeTxt = "🥉 Baru Mengenal";
    
    if (total > 0) {
        pct = Math.min(100, Math.floor((state.quizScore.user / total) * 100));
    }
    
    if (total >= 200) {
        badgeTxt = "🥇 Soulmate";
    } else if (total >= 100) {
        badgeTxt = "🥈 Pasangan Harmonis";
    }
    
    document.getElementById("games-compat-percent").textContent = `${pct}%`;
    document.getElementById("games-compat-progress").style.width = `${pct}%`;
    document.getElementById("games-badge-pill").textContent = badgeTxt;
}

function startCoupleQuiz() {
    currentQuizQuestionIndex = 0;
    document.getElementById("quiz-intro-card").classList.add("hidden");
    loadQuizQuestion();
}

function loadQuizQuestion() {
    const qData = QUIZ_QUESTIONS[currentQuizQuestionIndex];
    
    // Setup Step 1
    document.getElementById("quiz-q-text-step1").textContent = `Pertanyaan ${currentQuizQuestionIndex + 1}: ${qData.q}`;
    document.getElementById("q-opt-a-txt1").textContent = qData.opts[0];
    document.getElementById("q-opt-b-txt1").textContent = qData.opts[1];
    document.getElementById("q-opt-c-txt1").textContent = qData.opts[2];
    document.getElementById("q-opt-d-txt1").textContent = qData.opts[3];
    
    document.getElementById("quiz-step1-card").classList.remove("hidden");
    document.getElementById("quiz-step2-card").classList.add("hidden");
    document.getElementById("quiz-result-card").classList.add("hidden");
}

function selectSecretAnswer(ans) {
    userSecretAnswer = ans;
    
    // Progress to Step 2: Guess Partner's choice
    document.getElementById("quiz-step1-card").classList.add("hidden");
    
    // Setup Step 2 UI
    const qData = QUIZ_QUESTIONS[currentQuizQuestionIndex];
    document.getElementById("quiz-q-text-step2").textContent = `Tebak kesukaan ${state.partner.name}:`;
    document.getElementById("q-opt-a-txt2").textContent = qData.opts[0];
    document.getElementById("q-opt-b-txt2").textContent = qData.opts[1];
    document.getElementById("q-opt-c-txt2").textContent = qData.opts[2];
    document.getElementById("q-opt-d-txt2").textContent = qData.opts[3];
    
    document.getElementById("quiz-step2-card").classList.remove("hidden");
    showToast("Jawaban rahasiamu dikunci! Sekarang tebak pilihan pasangan.");
}

function submitPartnerGuess(ans) {
    const qData = QUIZ_QUESTIONS[currentQuizQuestionIndex];
    const isCorrect = (ans === qData.correct); // Mock correct checking
    
    document.getElementById("quiz-step2-card").classList.add("hidden");
    
    const resultCard = document.getElementById("quiz-result-card");
    const emoji = document.getElementById("quiz-res-emoji");
    const headline = document.getElementById("quiz-res-headline");
    const desc = document.getElementById("quiz-res-desc");
    
    if (isCorrect) {
        state.quizScore.user += 10;
        state.xpPoints += 15;
        emoji.textContent = "🎉";
        headline.textContent = "Jawabanmu Tepat!";
        desc.textContent = `Kamu menebak dengan benar kesukaan ${state.partner.name}! +10 Skor Game & +15 XP Hubungan.`;
        playSynthFrequency(600, 300);
    } else {
        // Partner gets score randomly to simulate competition
        state.quizScore.partner += 10;
        emoji.textContent = "😢";
        headline.textContent = "Kurang Tepat!";
        desc.textContent = `Pilihanmu tidak cocok dengan ${state.partner.name}. ${state.partner.name} mendapat poin!`;
        playSynthFrequency(220, 400);
    }
    
    saveStateToStorage();
    updateXPLevel();
    renderGamesScoreboard();
    
    resultCard.classList.remove("hidden");
}

function nextQuizQuestion() {
    currentQuizQuestionIndex++;
    if (currentQuizQuestionIndex < QUIZ_QUESTIONS.length) {
        loadQuizQuestion();
    } else {
        // Quiz completed
        document.getElementById("quiz-result-card").classList.add("hidden");
        const intro = document.getElementById("quiz-intro-card");
        intro.querySelector("h3").textContent = "Kuis Selesai! Papan skor diperbarui.";
        intro.querySelector("p").textContent = "Hebat! Kalian telah menyelesaikan semua pertanyaan tebak kesukaan pasangan hari ini.";
        intro.classList.remove("hidden");
    }
}

// --- 16. Anniversary Countdown confetti timer ---
function updateCountdown() {
    const annivInput = state.anniversaryDate;
    if (!annivInput) return;
    
    const nextAnnivDate = getNextAnniversaryDate(annivInput);
    const now = new Date();
    
    const diff = nextAnnivDate - now;
    if (diff <= 0) {
        // Confetti explosion anniversary day
        triggerConfetti("anniversary-confetti-canvas");
        return;
    }
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / 1000 / 60) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    
    const cdDays = document.getElementById("cd-days");
    if (cdDays) {
        cdDays.textContent = days.toString().padStart(2, '0');
        document.getElementById("cd-hours").textContent = hours.toString().padStart(2, '0');
        document.getElementById("cd-minutes").textContent = minutes.toString().padStart(2, '0');
        document.getElementById("cd-seconds").textContent = seconds.toString().padStart(2, '0');
    }
    
    // next target calculations
    const annivYearCount = nextAnnivDate.getFullYear() - new Date(annivInput).getFullYear();
    const countEl = document.getElementById("anniversary-next-count");
    if (countEl) {
        countEl.textContent = annivYearCount;
        document.getElementById("anniversary-next-date").textContent = formatDateIndo(nextAnnivDate);
    }
}

function getNextAnniversaryDate(annivDateStr) {
    const anniv = new Date(annivDateStr);
    const now = new Date();
    
    let nextAnniv = new Date(now.getFullYear(), anniv.getMonth(), anniv.getDate(), 0, 0, 0);
    if (nextAnniv < now) {
        nextAnniv.setFullYear(now.getFullYear() + 1);
    }
    return nextAnniv;
}

// Canvas floating Confetti simulator
function triggerConfetti(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    
    canvas.innerHTML = ""; // Clear old
    
    // Spawn 60 colorful confetti boxes floating
    for (let i = 0; i < 50; i++) {
        const p = document.createElement("div");
        p.style.position = "absolute";
        p.style.width = `${5 + Math.random() * 8}px`;
        p.style.height = `${5 + Math.random() * 8}px`;
        p.style.backgroundColor = ['#FF5C8A', '#FFD9E6', '#FFD700', '#3498DB', '#2ECC71'][Math.floor(Math.random()*5)];
        p.style.left = `${Math.random() * 100}%`;
        p.style.top = `${-10 - Math.random() * 20}px`;
        p.style.borderRadius = "50%";
        p.style.transform = `rotate(${Math.random() * 360}deg)`;
        
        canvas.appendChild(p);
        
        // animate floating down
        const duration = 2 + Math.random() * 3;
        const delay = Math.random() * 2;
        p.style.transition = `top ${duration}s linear ${delay}s, left ${duration}s ease-in-out ${delay}s`;
        
        setTimeout(() => {
            p.style.top = "100%";
            p.style.left = `${parseFloat(p.style.left) + (Math.random() * 20 - 10)}%`;
        }, 100);
    }
}

// --- 18. Settings Actions ---
function handleProfileUpdate(event) {
    event.preventDefault();
    const userName = document.getElementById("settings-user-name").value;
    const partnerName = document.getElementById("settings-partner-name").value;
    const annivDate = document.getElementById("settings-anniversary").value;
    
    if (userName && partnerName && annivDate) {
        state.user.name = userName;
        state.partner.name = partnerName;
        state.anniversaryDate = annivDate;
        
        saveStateToStorage();
        updateProfileLabels();
        showToast("Profil Hubungan berhasil diperbarui!", "success");
    }
}

function toggleDarkMode(checkbox) {
    if (checkbox.checked) {
        document.body.classList.add("dark-mode");
        localStorage.setItem("dark_mode", "true");
        showToast("Mode Gelap diaktifkan 🌙");
    } else {
        document.body.classList.remove("dark-mode");
        localStorage.setItem("dark_mode", "false");
        showToast("Mode Terang diaktifkan ☀️");
    }
}

function backupCoupleData() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 4));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `togetherly_backup_${state.partner.name}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast("Data hubungan berhasil diunduh!", "success");
}

function clearCoupleData() {
    const check = confirm("Apakah Anda yakin ingin menghapus seluruh kenangan dan data hubungan ini? Tindakan ini tidak dapat dibatalkan.");
    if (check) {
        localStorage.removeItem("togetherly_state");
        localStorage.removeItem("dark_mode");
        showToast("Semua data hubungan dibersihkan!", "error");
        setTimeout(() => {
            window.location.reload();
        }, 1500);
    }
}
