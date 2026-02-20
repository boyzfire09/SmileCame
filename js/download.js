const finalCanvas = document.getElementById("finalCanvas");
const ctx = finalCanvas.getContext("2d");
const stickerCanvas = document.getElementById("stickerCanvas");
const stickerCtx = stickerCanvas.getContext("2d");
const downloadBtn = document.getElementById("download-btn");
const stickerToggle = document.getElementById("sticker-btn");
const framePanel = document.getElementById("framePanel");
const stickerPanel = document.getElementById("stickerPanel");
const panelTitle = document.getElementById("panelTitle");

let capturedPhotos = [];
try {
  capturedPhotos = JSON.parse(sessionStorage.getItem("capturedPhotos")) || [];
} catch (e) {
  capturedPhotos = [];
}

const selectedLayout = sessionStorage.getItem("selectedLayout") || "grid";
let selectedFrameColor = "img/nude.jpg";

const canvasWidth = 640;
const imageHeight = 360;
const spacing = 60;
const framePadding = 50;
const logoSpace = 80;

// GRID 2x2
const gridW = 800;
const gridH = 900;
const gridPhotoW = 330;
const gridPhotoH = 360;
const gridGapX = 60;
const gridGapY = 50;
const gridPadX = 40;
const gridPadY = 40;

// SET UKURAN CANVAS
if (selectedLayout === "grid") {
  finalCanvas.width = gridW;
  finalCanvas.height = gridH;
} else {
  finalCanvas.width = canvasWidth;
  finalCanvas.height = framePadding + (imageHeight + spacing) * Math.max(capturedPhotos.length, 1) + logoSpace;
}

stickerCanvas.width = finalCanvas.width;
stickerCanvas.height = finalCanvas.height;

function syncOverlay() {
  const r = finalCanvas.getBoundingClientRect();
  stickerCanvas.style.width = r.width + "px";
  stickerCanvas.style.height = r.height + "px";
}
window.addEventListener("load", syncOverlay);
window.addEventListener("resize", syncOverlay);
setTimeout(syncOverlay, 300);

// DRAW COLLAGE
function drawCollage() {
  const bg = new Image();
  bg.onload = () => {
    ctx.clearRect(0, 0, finalCanvas.width, finalCanvas.height);
    ctx.drawImage(bg, 0, 0, finalCanvas.width, finalCanvas.height);
    if (selectedLayout === "grid") {
      drawGrid();
    } else {
      drawVertical();
    }
  };
  bg.onerror = () => {
    ctx.clearRect(0, 0, finalCanvas.width, finalCanvas.height);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);
    if (selectedLayout === "grid") drawGrid();
    else drawVertical();
  };
  bg.src = selectedFrameColor;
}

// VERTICAL LAYOUT
function drawVertical() {
  if (capturedPhotos.length === 0) return;
  let loaded = 0;
  capturedPhotos.forEach((src, i) => {
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, framePadding, framePadding + i * (imageHeight + spacing), canvasWidth - 2 * framePadding, imageHeight);
      if (++loaded === capturedPhotos.length) drawLogo();
    };
    img.onerror = () => {
      if (++loaded === capturedPhotos.length) drawLogo();
    };
    img.src = src;
  });
}

// GRID LAYOUT 2x2
function drawGrid() {
  if (capturedPhotos.length === 0) return;
  const pos = [
    { x: gridPadX, y: gridPadY },
    { x: gridPadX + gridPhotoW + gridGapX, y: gridPadY },
    { x: gridPadX, y: gridPadY + gridPhotoH + gridGapY },
    { x: gridPadX + gridPhotoW + gridGapX, y: gridPadY + gridPhotoH + gridGapY },
  ];
  let loaded = 0;
  capturedPhotos.forEach((src, i) => {
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, pos[i].x, pos[i].y, gridPhotoW, gridPhotoH);
      if (++loaded === capturedPhotos.length) drawLogoGrid();
    };
    img.onerror = () => {
      if (++loaded === capturedPhotos.length) drawLogoGrid();
    };
    img.src = src;
  });
}

// LOGO VERTICAL
function drawLogo() {
  const logo = new Image();
  logo.onload = () => {
    const lw = 300,
      lh = 200;
    ctx.drawImage(logo, (canvasWidth - lw) / 2, finalCanvas.height - logoSpace - 70, lw, lh);
  };
  logo.src = "img/logoo.png";
}

// LOGO GRID

function drawLogoGrid() {
  const logo = new Image();
  logo.onload = () => {
    const lw = 250;
    const lh = Math.round(lw * (408 / 612));
    ctx.drawImage(logo, (gridW - lw) / 2, gridH - lh + 40, lw, lh);
  };
  logo.src = "img/logoo.png";
}

// TOMBOL BINGKAI

document.querySelectorAll(".color-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    selectedFrameColor = btn.getAttribute("data-color");
    drawCollage();
  });
});

// DOWNLOAD

downloadBtn.addEventListener("click", () => {
  try {
    const merged = document.createElement("canvas");
    merged.width = finalCanvas.width;
    merged.height = finalCanvas.height;
    const mCtx = merged.getContext("2d");
    mCtx.drawImage(finalCanvas, 0, 0);
    mCtx.drawImage(stickerCanvas, 0, 0);

    if (merged.toBlob) {
      merged.toBlob((blob) => {
        if (!blob) {
          fallbackDownload(merged);
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "photobooth.png";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }, "image/png");
    } else {
      fallbackDownload(merged);
    }
  } catch (err) {
    alert("Download gagal: " + err.message + "\n\nCoba klik kanan canvas → Save image as.");
  }
});

function fallbackDownload(canvas) {
  try {
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "photobooth.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } catch (e) {
    alert("Download gagal karena browser memblokir akses gambar lokal.\nCoba buka file lewat server lokal (Live Server di VS Code).");
  }
}

// TOGGLE PANEL STIKER ↔ BINGKAI
let stickerMode = false;

stickerToggle.addEventListener("click", () => {
  stickerMode = !stickerMode;

  if (stickerMode) {
    framePanel.style.display = "none";
    stickerPanel.style.display = "flex";
    stickerCanvas.classList.add("active");
    panelTitle.textContent = "🎨 Pilih Stiker Anda ✨";
    stickerToggle.textContent = "🖼 Bingkai";
  } else {
    framePanel.style.display = "grid";
    stickerPanel.style.display = "none";
    stickerCanvas.classList.remove("active");
    panelTitle.textContent = "✨ Silahkan Pilih Bingkai Anda ✨";
    stickerToggle.textContent = "🎨 Stiker";
    selectedEmoji = null;
    document.querySelectorAll(".sticker-btn").forEach((b) => b.classList.remove("active"));
  }
});

// STIKER SYSTEM

let selectedEmoji = null;
let stickerSize = 60;
let placedStickers = [];

let isDragging = false;
let dragIndex = -1;
let dragOffX = 0;
let dragOffY = 0;

document.querySelectorAll(".sticker-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".sticker-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedEmoji = btn.getAttribute("data-emoji");
  });
});

const sizeSlider = document.getElementById("stickerSize");
const sizeLabel = document.getElementById("stickerSizeVal");
sizeSlider.addEventListener("input", () => {
  stickerSize = parseInt(sizeSlider.value);
  sizeLabel.textContent = stickerSize + "px";
});

function getPos(e) {
  const r = stickerCanvas.getBoundingClientRect();
  const sx = finalCanvas.width / r.width;
  const sy = finalCanvas.height / r.height;
  const cx = e.touches ? e.touches[0].clientX : e.clientX;
  const cy = e.touches ? e.touches[0].clientY : e.clientY;
  return { x: (cx - r.left) * sx, y: (cy - r.top) * sy };
}

function stickerAt(x, y) {
  for (let i = placedStickers.length - 1; i >= 0; i--) {
    const s = placedStickers[i];
    const h = s.size / 2;
    if (x >= s.x - h && x <= s.x + h && y >= s.y - h && y <= s.y + h) return i;
  }
  return -1;
}

function onStart(e) {
  e.preventDefault();
  const p = getPos(e);
  const idx = stickerAt(p.x, p.y);
  if (idx !== -1) {
    isDragging = true;
    dragIndex = idx;
    dragOffX = p.x - placedStickers[idx].x;
    dragOffY = p.y - placedStickers[idx].y;
    return;
  }
  if (selectedEmoji) {
    placedStickers.push({ emoji: selectedEmoji, x: p.x, y: p.y, size: stickerSize });
    renderStickers();
  }
}

function onMove(e) {
  if (!isDragging) return;
  e.preventDefault();
  const p = getPos(e);
  placedStickers[dragIndex].x = p.x - dragOffX;
  placedStickers[dragIndex].y = p.y - dragOffY;
  renderStickers();
}

function onEnd() {
  isDragging = false;
  dragIndex = -1;
}

stickerCanvas.addEventListener("mousedown", onStart);
stickerCanvas.addEventListener("touchstart", onStart, { passive: false });
stickerCanvas.addEventListener("mousemove", onMove);
stickerCanvas.addEventListener("touchmove", onMove, { passive: false });
stickerCanvas.addEventListener("mouseup", onEnd);
stickerCanvas.addEventListener("touchend", onEnd);

function renderStickers() {
  stickerCtx.clearRect(0, 0, stickerCanvas.width, stickerCanvas.height);
  placedStickers.forEach((s) => {
    stickerCtx.font = s.size + "px serif";
    stickerCtx.textAlign = "center";
    stickerCtx.textBaseline = "middle";
    stickerCtx.fillText(s.emoji, s.x, s.y);
  });
}

document.getElementById("undoStickerBtn").addEventListener("click", () => {
  placedStickers.pop();
  renderStickers();
});

document.getElementById("clearStickersBtn").addEventListener("click", () => {
  placedStickers = [];
  renderStickers();
});

drawCollage();
