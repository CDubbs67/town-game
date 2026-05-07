const canvas = document.getElementById('paint-canvas');
const ctx = canvas.getContext('2d');
const faceSelector = document.getElementById('face-selector');
const applyBtn = document.getElementById('apply-btn');
const clearBtn = document.getElementById('clear-btn');
const resetBtn = document.getElementById('reset-all-btn');
const colorInput = document.getElementById('brush-color');
const sizeInput = document.getElementById('brush-size');
const imageUpload = document.getElementById('image-upload');
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const toolBtns = document.querySelectorAll('.tool-btn');
const rotateX = document.getElementById('rotate-x');
const rotateY = document.getElementById('rotate-y');
const car = document.getElementById('car');

let drawing = false;
let currentTab = 'draw';
let currentTool = 'brush';
let startX, startY;
let lastFace = faceSelector.value;
const CANVAS_BG = '#1a1a2e';

// --- INITIALIZATION ---
init();

function init() {
    loadAllSavedArt();
    updateCanvasSize();
    loadPartToCanvas(faceSelector.value);
}

// --- SAVING & LOADING ---
function saveCanvasToPart(face) {
    const dataURL = canvas.toDataURL();
    localStorage.setItem(`car_art_${face}`, dataURL);
    document.getElementById(`wall-${face}`).style.backgroundImage = `url(${dataURL})`;
}

function loadPartToCanvas(face) {
    const saved = localStorage.getItem(`car_art_${face}`);
    ctx.fillStyle = CANVAS_BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (saved) {
        const img = new Image();
        img.onload = () => ctx.drawImage(img, 0, 0);
        img.src = saved;
    }
}

function loadAllSavedArt() {
    const faces = ['front', 'back', 'left', 'right', 'top', 'windshield', 'hood', 'cabin-left', 'cabin-right'];
    faces.forEach(face => {
        const saved = localStorage.getItem(`car_art_${face}`);
        if (saved) {
            const wall = document.getElementById(`wall-${face}`);
            if (wall) wall.style.backgroundImage = `url(${saved})`;
        }
    });
}

// --- TOOL LOGIC ---
toolBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        toolBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentTool = btn.dataset.tool;
    });
});

canvas.addEventListener('mousedown', (e) => {
    drawing = true;
    const rect = canvas.getBoundingClientRect();
    startX = (e.clientX - rect.left) * (canvas.width / rect.width);
    startY = (e.clientY - rect.top) * (canvas.height / rect.height);
    if (currentTool === 'brush' || currentTool === 'eraser') drawBrush(startX, startY);
});

canvas.addEventListener('mousemove', (e) => {
    if (!drawing) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    if (currentTool === 'brush' || currentTool === 'eraser') drawBrush(x, y);
});

canvas.addEventListener('mouseup', (e) => {
    if (!drawing) return;
    if (currentTool === 'circle') {
        const rect = canvas.getBoundingClientRect();
        const endX = (e.clientX - rect.left) * (canvas.width / rect.width);
        const endY = (e.clientY - rect.top) * (canvas.height / rect.height);
        drawCircle(startX, startY, endX, endY);
    }
    drawing = false;
    ctx.beginPath();
});

function drawBrush(x, y) {
    ctx.lineWidth = sizeInput.value;
    ctx.lineCap = 'round';
    ctx.strokeStyle = currentTool === 'eraser' ? CANVAS_BG : colorInput.value;
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
}

function drawCircle(x1, y1, x2, y2) {
    const radius = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    ctx.lineWidth = sizeInput.value;
    ctx.strokeStyle = currentTool === 'eraser' ? CANVAS_BG : colorInput.value;
    ctx.beginPath();
    ctx.arc(x1, y1, radius, 0, 2 * Math.PI);
    ctx.stroke();
}

// --- UI EVENTS ---
faceSelector.addEventListener('change', () => {
    saveCanvasToPart(lastFace); // Save previous work
    updateCanvasSize();
    loadPartToCanvas(faceSelector.value); // Load new part
    lastFace = faceSelector.value;
});

applyBtn.addEventListener('click', () => {
    const selectedFace = faceSelector.value;
    if (currentTab === 'draw') {
        saveCanvasToPart(selectedFace);
    } else if (currentTab === 'upload' && uploadedImage) {
        localStorage.setItem(`car_art_${selectedFace}`, uploadedImage);
        document.getElementById(`wall-${selectedFace}`).style.backgroundImage = `url(${uploadedImage})`;
    }
    applyBtn.textContent = 'Saved!';
    setTimeout(() => applyBtn.textContent = 'Apply & Save', 1000);
});

resetBtn.addEventListener('click', () => {
    if (confirm('Clear ALL artwork and reset the car?')) {
        const faces = ['front', 'back', 'left', 'right', 'top', 'windshield', 'hood', 'cabin-left', 'cabin-right'];
        faces.forEach(f => {
            localStorage.removeItem(`car_art_${f}`);
            const wall = document.getElementById(`wall-${f}`);
            if (wall) wall.style.backgroundImage = 'none';
        });
        loadPartToCanvas(faceSelector.value);
    }
});

clearBtn.addEventListener('click', () => {
    ctx.fillStyle = CANVAS_BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
});

function updateCanvasSize() {
    const val = faceSelector.value;
    if (val === 'left' || val === 'right') { canvas.width = 200; canvas.height = 40; }
    else if (val === 'front' || val === 'back') { canvas.width = 80; canvas.height = 40; }
    else if (val === 'top') { canvas.width = 80; canvas.height = 80; }
    else if (val === 'windshield') { canvas.width = 80; canvas.height = 50; }
    else if (val === 'hood') { canvas.width = 80; canvas.height = 80; }
    else if (val.includes('cabin')) { canvas.width = 80; canvas.height = 40; }
}

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(`${btn.dataset.tab}-tab`).classList.add('active');
        currentTab = btn.dataset.tab;
    });
});

let uploadedImage = null;
imageUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => uploadedImage = event.target.result;
        reader.readAsDataURL(file);
    }
});

function updateRotation() {
    car.style.transform = `rotateX(${rotateX.value}deg) rotateY(${rotateY.value}deg)`;
}
rotateX.addEventListener('input', updateRotation);
rotateY.addEventListener('input', updateRotation);
