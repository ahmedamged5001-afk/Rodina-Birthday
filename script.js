// =====================================
// 1) إعدادات الموقع
// =====================================

// وضع المعاينة: true لمشاهدة الموقع الآن أثناء التطوير.
// قبل النشر يجب تعطيل المعاينة ومراجعة حماية الموقع.
const PREVIEW_MODE = true;

// كلمة مرور شاشة الدخول الحالية.
// تنبيه: وجودها في JavaScript لا يوفر حماية حقيقية.
const PASSWORD = "28122012";

// موعد عيد الميلاد بتوقيت مصر
const birthdayDate = new Date("2026-12-28T00:00:00+02:00");


// =====================================
// 2) عناصر الصفحة
// =====================================

const loginScreen = document.getElementById("login-screen");
const countdownScreen = document.getElementById("countdown-screen");
const birthdayContent = document.getElementById("birthday-content");

const passwordInput = document.getElementById("password");
const loginButton = document.getElementById("login-btn");
const errorMessage = document.getElementById("error-message");

const daysElement = document.getElementById("days");
const hoursElement = document.getElementById("hours");
const minutesElement = document.getElementById("minutes");
const secondsElement = document.getElementById("seconds");


// =====================================
// 3) تسجيل الدخول
// =====================================

loginButton.addEventListener("click", checkPassword);

passwordInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        checkPassword();
    }
});

function checkPassword() {
    const enteredPassword = passwordInput.value;

    if (enteredPassword === PASSWORD) {
        errorMessage.textContent = "";
        loginScreen.classList.add("hidden");

        if (PREVIEW_MODE || new Date() >= birthdayDate) {
            openBirthday();
        } else {
            countdownScreen.classList.remove("hidden");
            startCountdown();
        }
    } else {
        errorMessage.textContent = "كلمة السر مش صحيحة، حاولي تاني 💗";
        passwordInput.value = "";
        passwordInput.focus();
    }
}


// =====================================
// 4) العد التنازلي
// =====================================

let countdownInterval;

function startCountdown() {
    updateCountdown();

    countdownInterval = setInterval(updateCountdown, 1000);
}

function updateCountdown() {
    const now = new Date();
    const difference = birthdayDate.getTime() - now.getTime();

    if (difference <= 0) {
        clearInterval(countdownInterval);
        openBirthday();
        return;
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor(
        (difference / (1000 * 60 * 60)) % 24
    );
    const minutes = Math.floor(
        (difference / (1000 * 60)) % 60
    );
    const seconds = Math.floor(
        (difference / 1000) % 60
    );

    daysElement.textContent = String(days).padStart(2, "0");
    hoursElement.textContent = String(hours).padStart(2, "0");
    minutesElement.textContent = String(minutes).padStart(2, "0");
    secondsElement.textContent = String(seconds).padStart(2, "0");
}


// =====================================
// 5) فتح المفاجأة
// =====================================

function openBirthday() {
    loginScreen.classList.add("hidden");
    countdownScreen.classList.add("hidden");
    birthdayContent.classList.remove("hidden");

    loadPhotos();
}


// =====================================
// 6) تحميل الصور من photos.json
// =====================================

const photoMosaic = document.getElementById("photo-mosaic");
const photoCounter = document.getElementById("photo-counter");

async function loadPhotos() {
    try {
        const response = await fetch("images/photos.json");

        if (!response.ok) {
            throw new Error("لم نتمكن من قراءة ملف الصور");
        }

        const photos = await response.json();

        if (!Array.isArray(photos) || photos.length === 0) {
            showPhotoMessage("لسه مفيش صور مضافة 💗");
            return;
        }

        createHeartMosaic(photos);

    } catch (error) {
        console.error(error);
        showPhotoMessage("مش قادرين نحمل الصور. راجعي ملف photos.json 💗");
    }
}

function showPhotoMessage(message) {
    photoMosaic.innerHTML = "";

    const paragraph = document.createElement("p");
    paragraph.className = "no-photos";
    paragraph.textContent = message;

    photoMosaic.appendChild(paragraph);
}


// =====================================
// 7) تكوين القلب من الصور
// =====================================

const gridColumns = 13;
const gridRows = 11;

function isInsideHeart(x, y) {
    const formula = Math.pow(
        x * x + y * y - 1,
        3
    ) - (x * x * Math.pow(y, 3));

    return formula <= 0;
}

function getHeartCells() {
    const cells = [];

    for (let row = 0; row < gridRows; row++) {
        for (let col = 0; col < gridColumns; col++) {

            const x = ((col + 0.5) / gridColumns) * 2.4 - 1.2;
            const y = 1.2 - ((row + 0.5) / gridRows) * 2.4;

            if (isInsideHeart(x, y)) {
                cells.push({
                    row: row + 1,
                    col: col + 1
                });
            }
        }
    }

    return cells;
}

function createHeartMosaic(photos) {
    photoMosaic.innerHTML = "";

    const cells = getHeartCells();

    // نكرر الصور عند الحاجة حتى يظل شكل القلب متصلًا وممتلئًا.
    const minimumTiles = cells.length;
    const tilesToCreate = Math.max(minimumTiles, photos.length);

    for (let i = 0; i < tilesToCreate; i++) {
        const photo = photos[i % photos.length];

        const tile = document.createElement("button");
        tile.className = "photo-tile";
        tile.type = "button";
        tile.setAttribute("aria-label", `عرض الصورة ${i + 1}`);

        const image = document.createElement("img");

        image.src = `images/${photo}`;
        image.alt = `ذكرى رقم ${i + 1}`;
        image.loading = "lazy";
        image.draggable = false;

        image.addEventListener("error", function () {
            tile.style.background = "#f5b9d0";
            tile.innerHTML = "💗";
        });

        tile.appendChild(image);

        const cell = cells[i % cells.length];

        tile.style.gridRow = cell.row;
        tile.style.gridColumn = cell.col;

        tile.addEventListener("click", function () {
            openPhoto(image.src, image.alt);
        });

        photoMosaic.appendChild(tile);
    }

    photoCounter.textContent =
        `عندنا ${photos.length} صورة مختلفة من ذكرياتنا 💕`;

    setupHeartRotation();
}


// =====================================
// 8) تحريك القلب يمين وشمال
// =====================================

const heartWheel = document.getElementById("heart-wheel");
const rotateLeftButton = document.getElementById("rotate-left");
const rotateRightButton = document.getElementById("rotate-right");

let rotationY = -12;
let rotationX = -5;

let isDragging = false;
let startX = 0;
let startY = 0;

let previousX = 0;
let previousTime = 0;
let velocity = 0;

let animationFrame = null;

function renderHeart() {
    photoMosaic.style.transform =
        `rotateX(${rotationX}deg) rotateY(${rotationY}deg)`;
}

function setupHeartRotation() {
    renderHeart();

    if (heartWheel.dataset.ready === "true") {
        return;
    }

    heartWheel.dataset.ready = "true";

    heartWheel.addEventListener("pointerdown", startDragging);
    window.addEventListener("pointermove", dragHeart);
    window.addEventListener("pointerup", stopDragging);
    window.addEventListener("pointercancel", stopDragging);

    rotateLeftButton.addEventListener("click", function () {
        stopInertia();
        rotationY -= 35;
        renderHeart();
    });

    rotateRightButton.addEventListener("click", function () {
        stopInertia();
        rotationY += 35;
        renderHeart();
    });
}

function startDragging(event) {
    // لا نبدأ السحب عند الضغط على صورة.
    if (event.target.closest(".photo-tile")) {
        return;
    }

    stopInertia();

    isDragging = true;
    startX = event.clientX;
    startY = event.clientY;

    previousX = event.clientX;
    previousTime = Date.now();
    velocity = 0;

    heartWheel.classList.add("dragging");
    heartWheel.setPointerCapture?.(event.pointerId);
}

function dragHeart(event) {
    if (!isDragging) return;

    const currentX = event.clientX;
    const currentY = event.clientY;

    const deltaX = currentX - startX;
    const deltaY = currentY - startY;

    rotationY += deltaX * 0.65;
    rotationX -= deltaY * 0.25;

    rotationX = Math.max(-18, Math.min(18, rotationX));

    const now = Date.now();
    const timeDifference = Math.max(1, now - previousTime);

    velocity = (currentX - previousX) / timeDifference;

    previousX = currentX;
    previousTime = now;

    startX = currentX;
    startY = currentY;

    renderHeart();
}

function stopDragging() {
    if (!isDragging) return;

    isDragging = false;
    heartWheel.classList.remove("dragging");

    startInertia();
}


// =====================================
// 9) استمرار الدوران بعد السحب
// =====================================

function startInertia() {
    stopInertia();

    function animate() {
        if (Math.abs(velocity) < 0.01) {
            animationFrame = null;
            return;
        }

        rotationY += velocity * 12;
        velocity *= 0.94;

        renderHeart();

        animationFrame = requestAnimationFrame(animate);
    }

    animationFrame = requestAnimationFrame(animate);
}

function stopInertia() {
    if (animationFrame !== null) {
        cancelAnimationFrame(animationFrame);
        animationFrame = null;
    }

    velocity = 0;
}


// =====================================
// 10) تكبير الصور
// =====================================

const photoModal = document.getElementById("photo-modal");
const modalImage = document.getElementById("modal-image");
const modalCaption = document.getElementById("modal-caption");
const closeModalButton = document.getElementById("close-modal");

function openPhoto(source, caption) {
    modalImage.src = source;
    modalCaption.textContent = caption;
    photoModal.classList.remove("hidden");
}

function closePhoto() {
    photoModal.classList.add("hidden");
    modalImage.src = "";
}

closeModalButton.addEventListener("click", closePhoto);

photoModal.addEventListener("click", function (event) {
    if (event.target === photoModal) {
        closePhoto();
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closePhoto();
    }
});