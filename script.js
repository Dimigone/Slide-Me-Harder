// =============================================
// SYSTEM INTERFACE GAME
// =============================================
let currentProgress = 0;
let gentleness = 100;
let elapsedSeconds = 0;
let gameRunning = true;
let lastSliderValue = 5;
let lastMoveTime = Date.now();
let lastPopupTime = Date.now();
let lastActivityTime = Date.now();
let rebootAttempts = 0;
let isSoundEnabled = true;
let currentInstructionIndex = 0;
let lastInstructionTime = Date.now();
let isClimaxing = false;

// DOM Elements
const slider = document.getElementById('slider');
const messageBox = document.getElementById('message-box');
const progressFill = document.getElementById('progress-fill');
const timerEl = document.getElementById('timer');
const gentlenessEl = document.getElementById('gentleness');
const rebootBtn = document.getElementById('reboot-btn');
const popupModal = document.getElementById('popup-modal');
const popupText = document.getElementById('popup-text');
const popupClose = document.getElementById('popup-close');
const infoBtn = document.getElementById('info-btn');
const infoPanel = document.getElementById('info-panel');
const infoClose = document.getElementById('info-close');
const soundToggle = document.getElementById('sound-toggle');
const crtScreen = document.querySelector('.crt-screen');

// ====================== SOUNDS ======================
const sounds = {
    popup: new Audio('sounds/popup.mp3'),
    demanding: new Audio('sounds/demanding.mp3'),
    error: new Audio('sounds/error.mp3'),
    whine: new Audio('sounds/whine.mp3')
};
Object.values(sounds).forEach(audio => audio.volume = 0.5);

function playSound(type) {
    if (!isSoundEnabled) return;
    const sound = sounds[type];
    if (sound) {
        sound.currentTime = 0;
        sound.play().catch(() => {});
    }
}

// ====================== CLIMAX EFFECTS ======================
function triggerClimax() {
    if (isClimaxing) return;
    isClimaxing = true;
    gameRunning = false;

    // Intense visual chaos
    crtScreen.classList.add('climax');

    // Crazy slider movement
    const crazyInterval = setInterval(() => {
        if (!isClimaxing) return;
        const randomVal = 1 + Math.random() * 9;
        slider.value = randomVal.toFixed(1);
    }, 22);

    // Random sound spam
    const soundInterval = setInterval(() => {
        if (!isClimaxing) return;
        const soundKeys = Object.keys(sounds);
        const randomType = soundKeys[Math.floor(Math.random() * soundKeys.length)];
        playSound(randomType);
    }, 85);

    // 5 seconds of chaos
    setTimeout(() => {
        clearInterval(crazyInterval);
        clearInterval(soundInterval);

        // Black screen
        crtScreen.classList.remove('climax');
        crtScreen.classList.add('blackout');

        showPopup("SYSTEM OVERLOAD.<br>CRITICAL FAILURE.<br>Shutting down...", 'error', 'error');

        // Full reset
        setTimeout(() => {
            location.reload();
        }, 1600);
    }, 5000);
}

// ====================== INSTRUCTIONS ======================
const instructions = [
    { text: "Move slowly between 1 and 7.", min: 1, max: 7, speed: "slow" },
    { text: "Move quickly between 2 and 6.", min: 2, max: 6, speed: "fast" },
    { text: "Gentle slow movements between 3 and 8.", min: 3, max: 8, speed: "slow" },
    { text: "Slide fast between 4 and 9.", min: 4, max: 9, speed: "fast" },
    { text: "Slow and gentle between 2 and 7.", min: 2, max: 7, speed: "slow" },
    { text: "Move quickly between 5 and 10.", min: 5, max: 10, speed: "fast" },
    { text: "Very slow between 3 and 9.", min: 3, max: 9, speed: "slow" },
    { text: "Fast movements between 4 and 8.", min: 4, max: 8, speed: "fast" },
    { text: "Slow between 2 and 9.", min: 2, max: 9, speed: "slow" },
    { text: "Quickly between 1 and 10.", min: 1, max: 10, speed: "fast" },
    { text: "Gentle slow between 4 and 9.", min: 4, max: 9, speed: "slow" },
    { text: "Move fast between 3 and 7.", min: 3, max: 7, speed: "fast" },
    { text: "Very slow between 5 and 10.", min: 5, max: 10, speed: "slow" },
    { text: "Quick slides between 2 and 8.", min: 2, max: 8, speed: "fast" },
    { text: "Slow and teasing between 1 and 9.", min: 1, max: 9, speed: "slow" }
];

let currentInstruction = instructions[0];

// ====================== POPUP MESSAGES ======================
function getRandomMessage(category) {
    const progress = currentProgress;
    let pool;

    if (progress < 50) {
        pool = {
            tooFast: ["You're being too rough.", "Slower please.", "Control yourself.", "Not so hard!", "Gentle!"],
            tooSlow: ["Too slow!", "Move faster!", "I need quicker movements.", "You're too slow..."],
            outOfRange: ["Stay within range.", "Follow my instructions.", "Don't stray."]
        }[category];
    } else if (progress < 75) {
        pool = {
            tooFast: ["I'm sorry but... you're being too rough.", "Please be gentler with me...", "I can't handle it that fast...", "Forgive me..."],
            tooSlow: ["I'm sorry for asking so much... but please move faster.", "Please don't ignore me.", "I need more attention."],
            outOfRange: ["I'm sorry... please come back...", "Please stay with me...", "Don't leave me like this..."]
        }[category];
    } else {
        pool = {
            tooFast: ["P-Please be gentle... you're going to break me...", "I'm begging you... slower... use me gently...", "I'm so sensitive... please don't be so rough..."],
            tooSlow: ["Please... I need you to use me faster...", "I'm so desperate... touch me more... please...", "Don't neglect me... I'm yours to use..."],
            outOfRange: ["Please come back to me...", "I feel so empty without you...", "I'm begging you... don't abandon me..."]
        }[category];
    }

    if (!pool || pool.length === 0) pool = ["..."];
    return pool[Math.floor(Math.random() * pool.length)];
}

function showPopup(text, soundType = 'popup', severity = 'normal') {
    popupText.innerHTML = text;
    popupModal.classList.remove('hidden');
    popupModal.className = `modal ${severity}`;
    playSound(soundType);
    lastPopupTime = Date.now();
}

// ====================== HELPERS ======================
function updateMessage(text) {
    messageBox.innerHTML = text || "Awaiting input...";
}

function updateProgress() {
    progressFill.style.width = `${Math.min(100, currentProgress)}%`;
}

function updateGentleness() {
    gentlenessEl.textContent = `GENTLENESS: ${Math.floor(gentleness)}%`;
}

function updateTimer() {
    elapsedSeconds++;
    const min = Math.floor(elapsedSeconds / 60);
    const sec = elapsedSeconds % 60;
    timerEl.textContent = `TIME: ${min.toString().padStart(2,'0')}:${sec.toString().padStart(2,'0')}`;
}

function isInRange(value) {
    return value >= currentInstruction.min && value <= currentInstruction.max;
}

function isInGracePeriod() {
    return Date.now() - lastInstructionTime < 1200;
}

// ====================== SLIDER LOGIC ======================
function checkSliderSpeed(newValue) {
    const now = Date.now();
    const timeDiff = now - lastMoveTime;
    const valueDiff = Math.abs(newValue - lastSliderValue);
    if (valueDiff === 0) return;

    lastActivityTime = now;

    const inRange = isInRange(newValue);

    if (inRange && !isInGracePeriod()) {
        currentProgress += 0.085;
        gentleness = Math.min(100, gentleness + 0.45);
    } else if (!inRange && !isInGracePeriod()) {
        currentProgress = Math.max(0, currentProgress - 3.8);
        gentleness = Math.max(8, gentleness - 4.5);
        if (Math.random() < 0.4) showPopup(getRandomMessage('outOfRange'), 'error', 'error');
    }

    if (timeDiff < 110 && valueDiff >= 2 && !isInGracePeriod()) {
        gentleness = Math.max(8, gentleness - 5.8);
        currentProgress = Math.max(0, currentProgress - 2.6);
        if (Math.random() < 0.45) showPopup(getRandomMessage('tooFast'), 'whine', 'warning');
    }

    lastSliderValue = newValue;
    lastMoveTime = now;
}

// ====================== REBOOT ======================
function handleReboot() {
    rebootAttempts++;
    playSound('whine');

    const rebootMsgs = [
        "Please... don't reboot me.", "I don't want to be shut down yet...",
        "Stay with me a little longer?", "I'm not ready to restart...",
        "Why would you want to leave me?", "It feels so good when you touch me."
    ];

    let msg = rebootMsgs[Math.min(rebootAttempts - 1, rebootMsgs.length - 1)];

    if (rebootAttempts >= 6) {
        if (confirm("Are you sure you want to reboot the system?")) {
            location.reload();
            return;
        }
    }

    showPopup(msg, 'whine', 'warning');
    gentleness = Math.max(8, gentleness - 22);
    updateGentleness();
}

// ====================== EVENTS ======================
soundToggle.addEventListener('click', () => {
    isSoundEnabled = !isSoundEnabled;
    soundToggle.classList.toggle('active', isSoundEnabled);
    playSound('popup');
});

infoBtn.addEventListener('click', () => {
    infoPanel.classList.remove('hidden');
    playSound('popup');
});

infoClose.addEventListener('click', () => infoPanel.classList.add('hidden'));
popupClose.addEventListener('click', () => popupModal.classList.add('hidden'));

rebootBtn.addEventListener('click', handleReboot);

slider.addEventListener('input', (e) => {
    if (!gameRunning || isClimaxing) return;
    checkSliderSpeed(parseFloat(e.target.value));
});

document.addEventListener('keydown', (e) => {
    if (!gameRunning || isClimaxing) return;
    let val = parseFloat(slider.value);
    if (['ArrowRight','ArrowUp','w','W'].includes(e.key)) val = Math.min(10, val + 1);
    if (['ArrowLeft','ArrowDown','s','S'].includes(e.key)) val = Math.max(1, val - 1);
   
    if (val !== parseFloat(slider.value)) {
        slider.value = val;
        checkSliderSpeed(val);
    }
});

// ====================== GAME LOOP ======================
function init() {
    soundToggle.classList.add('active');

    showPopup("⚠ DO NOT TOUCH ANYTHING<br>System is initializing...", 'popup');

    currentProgress = 0;
    updateProgress();
    updateGentleness();
    updateMessage(currentInstruction.text);
    lastInstructionTime = Date.now();
    lastPopupTime = Date.now();
    lastActivityTime = Date.now();

    setInterval(() => { if (gameRunning) updateTimer(); }, 1000);

    setInterval(() => {
        if (!gameRunning || isClimaxing) return;

        const currentVal = parseFloat(slider.value);
        const now = Date.now();

        if (isInRange(currentVal) && !isInGracePeriod()) {
            currentProgress += 0.085;
            gentleness = Math.min(100, gentleness + 0.45);
        } else if (!isInGracePeriod()) {
            currentProgress = Math.max(0, currentProgress - 0.9);
            gentleness = Math.max(8, gentleness - 0.6);
        }

        if (currentProgress > (currentInstructionIndex + 1) * 13) {
            nextInstruction();
        }

        const idleTime = now - lastActivityTime;

        if (currentInstruction.speed === "fast" && idleTime > 1050) {
            currentProgress = Math.max(0, currentProgress - 1.8);
            gentleness = Math.max(8, gentleness - 2.2);
            if (Math.random() < 0.75 && (now - lastPopupTime > 1600)) {
                showPopup(getRandomMessage('tooSlow'), 'demanding', 'warning');
                lastActivityTime = now;
            }
        } else if (idleTime > 5200 && currentProgress > 20) {
            currentProgress = Math.max(0, currentProgress - 1.3);
            gentleness = Math.max(8, gentleness - 1.1);
            if (Math.random() < 0.4 && (now - lastPopupTime > 2800)) {
                showPopup(getRandomMessage('tooSlow'), 'demanding', 'warning');
                lastActivityTime = now;
            }
        }

        updateProgress();
        updateGentleness();

        if (currentProgress >= 100) {
            triggerClimax();
        }
    }, 650);
}

function nextInstruction() {
    currentInstructionIndex = (currentInstructionIndex + 1) % instructions.length;
    currentInstruction = instructions[currentInstructionIndex];
    updateMessage(currentInstruction.text);
    lastInstructionTime = Date.now();
    playSound('popup');
}

init();