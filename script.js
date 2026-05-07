const canvas = document.getElementById('paint-canvas');
const ctx = canvas.getContext('2d');
const faceSelector = document.getElementById('face-selector');
const applyBtn = document.getElementById('apply-btn');
const clearBtn = document.getElementById('clear-btn');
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

// Initialize Canvas
ctx.fillStyle = '#1a1a2e';
ctx.fillRect(0, 0, canvas.width, canvas.height);

// Tool Selection Logic
toolBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        toolBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentTool = btn.dataset.tool;
    });
});

// Drawing Events
canvas.addEventListener('mousedown', (e) => {
    drawing = true;
    const rect = canvas.getBoundingClientRect();
    startX = (e.clientX - rect.left) * (canvas.width / rect.width);
    startY = (e.clientY - rect.top) * (canvas.height / rect.height);
    
    if (currentTool === 'brush') {
        drawBrush(startX, startY);
    }
});

canvas.addEventListener('mousemove', (e) => {
    if (!drawing || currentTool !== 'brush') return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    drawBrush(x, y);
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
    ctx.strokeStyle = colorInput.value;
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
}

function drawCircle(x1, y1, x2, y2) {
    const radius = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    ctx.lineWidth = sizeInput.value;
    ctx.strokeStyle = colorInput.value;
    ctx.beginPath();
    ctx.arc(x1, y1, radius, 0, 2 * Math.PI);
    ctx.stroke();
}

clearBtn.addEventListener('click', () => {
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
});

// Tab & Upload Logic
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
        reader.onload = (event) => {
            uploadedImage = event.target.result;
            document.querySelector('.upload-area p').textContent = `Loaded: ${file.name}`;
        };
        reader.readAsDataURL(file);
    }
});

applyBtn.addEventListener('click', () => {
    const selectedFace = faceSelector.value;
    const targetWall = document.getElementById(`wall-${selectedFace}`);
    if (currentTab === 'draw') {
        targetWall.style.backgroundImage = `url(${canvas.toDataURL()})`;
    } else if (currentTab === 'upload' && uploadedImage) {
        targetWall.style.backgroundImage = `url(${uploadedImage})`;
    }
    applyBtn.textContent = 'Applied!';
    setTimeout(() => applyBtn.textContent = 'Apply to Part', 1000);
});

function updateRotation() {
    car.style.transform = `rotateX(${rotateX.value}deg) rotateY(${rotateY.value}deg)`;
}
rotateX.addEventListener('input', updateRotation);
rotateY.addEventListener('input', updateRotation);

faceSelector.addEventListener('change', () => {
    const val = faceSelector.value;
    if (val === 'left' || val === 'right') { canvas.width = 200; canvas.height = 40; }
    else if (val === 'front' || val === 'back') { canvas.width = 80; canvas.height = 40; }
    else if (val === 'top') { canvas.width = 80; canvas.height = 80; }
    else if (val === 'windshield') { canvas.width = 80; canvas.height = 50; }
    else if (val === 'hood') { canvas.width = 80; canvas.height = 80; }
    else if (val.includes('cabin')) { canvas.width = 80; canvas.height = 40; }
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
});
