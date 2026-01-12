/* =====================================
   Loader Controller for Jarvis / Eel UI
   ===================================== */

/* ---------- Get Elements ---------- */
const loader = document.getElementById("loader");
const faceAuth = document.getElementById("faceAuth");
const faceAuthSuccess = document.getElementById("faceAuthSuccess");
const startScreen = document.getElementById("startScreen");

/* ---------- Utility Functions ---------- */
function show(el) {
    if (el) el.style.display = "flex";
}

function hide(el) {
    if (el) el.style.display = "none";
}

/* ---------- Loader ---------- */
function showLoader() {
    show(loader);
}

function hideLoader() {
    hide(loader);
}

/* ---------- Face Authentication ---------- */
function showFaceAuth() {
    show(faceAuth);
}

function hideFaceAuth() {
    hide(faceAuth);
}

function showFaceAuthSuccess() {
    show(faceAuthSuccess);
}

function hideFaceAuthSuccess() {
    hide(faceAuthSuccess);
}

/* ---------- Start Screen ---------- */
function showStart() {
    show(startScreen);
}

function hideStart() {
    hide(startScreen);
}

/* ---------- Initial State ---------- */
document.addEventListener("DOMContentLoaded", () => {
    showLoader();

    // Simulate loading delay (optional)
    setTimeout(() => {
        hideLoader();
        showFaceAuth();
    }, 2000);
});
