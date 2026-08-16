const COLOR_PRIMARY = "#2563eb";
const COLOR_PRIMARY_SOFT = "rgba(37, 99, 235, 0.12)";
const COLOR_GRID = "#e2e8f0";
const COLOR_TEXT_MUTED = "#64748b";
const COLOR_SURFACE = "#ffffff";

function setupCanvas(canvas) {
  const parent = canvas.parentElement;
  const rect = parent.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const width = Math.max(rect.width, 240);
  const height = canvas.dataset.height ? Number(canvas.dataset.height) : 260;

  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

function attachTooltip(canvas) {
  let tooltip = canvas.parentElement.querySelector(".chart-tooltip");
  if (!tooltip) {
    tooltip = document.createElement("div");
    tooltip.className = "chart-tooltip";
    Object.assign(tooltip.style, {
      position: "absolute",
      pointerEvents: "none",
      background: "#0f172a",
      color: "#fff",
      padding: "6px 10px",
      borderRadius: "6px",
      fontSize: "12px",
      fontWeight: "600",
      whiteSpace: "nowrap",
      opacity: "0",
      transform: "translate(-50%, -120%)",
      transition: "opacity 100ms ease",
      zIndex: "5",
    });
    canvas.parentElement.style.position = "relative";
    canvas.parentElement.appendChild(tooltip);
  }
  return tooltip;
}

export function renderBarChart(canvas, items) {
  const { ctx, width, height } = setupCanvas(canvas);
  ctx.clearRect(0, 0, width, height);

  const paddingLeft = 44;
  const paddingRight = 12;
  const paddingTop = 16;
  const paddingBottom = 56;
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const maxValue = Math.max(...items.map((item) => item.value), 1);
  const gridLines = 4;

  ctx.strokeStyle = COLOR_GRID;
  ctx.fillStyle = COLOR_TEXT_MUTED;
  ctx.font = "11px -apple-system, sans-serif";
  ctx.lineWidth = 1;

  for (let i = 0; i <= gridLines; i++) {
    const y = paddingTop + (chartHeight / gridLines) * i;
    ctx.beginPath();
    ctx.moveTo(paddingLeft, y);
    ctx.lineTo(width - paddingRight, y);
    ctx.stroke();
    const value = Math.round(maxValue - (maxValue / gridLines) * i);
    ctx.textAlign = "right";
    ctx.fillText(formatAxisValue(value), paddingLeft - 8, y + 3);
  }

  const barSlot = chartWidth / items.length;
  const barWidth = Math.min(barSlot * 0.55, 44);

  const bars = items.map((item, index) => {
    const barHeight = (item.value / maxValue) * chartHeight;
    const x = paddingLeft + barSlot * index + (barSlot - barWidth) / 2;
    const y = paddingTop + chartHeight - barHeight;

    const gradient = ctx.createLinearGradient(0, y, 0, paddingTop + chartHeight);
    gradient.addColorStop(0, COLOR_PRIMARY);
    gradient.addColorStop(1, "#60a5fa");
    ctx.fillStyle = gradient;
    drawRoundedRectTop(ctx, x, y, barWidth, barHeight, 4);
    ctx.fill();

    ctx.fillStyle = COLOR_TEXT_MUTED;
    ctx.textAlign = "center";
    const label = item.label.length > 12 ? `${item.label.slice(0, 11)}…` : item.label;
    ctx.save();
    ctx.translate(x + barWidth / 2, paddingTop + chartHeight + 14);
    ctx.fillText(label, 0, 0);
    ctx.restore();

    return { x, y, width: barWidth, height: barHeight, item };
  });

  const tooltip = attachTooltip(canvas);
  canvas.onmousemove = (event) => {
    const rect = canvas.getBoundingClientRect();
    const mx = event.clientX - rect.left;
    const my = event.clientY - rect.top;
    const hit = bars.find((bar) => mx >= bar.x && mx <= bar.x + bar.width && my >= bar.y && my <= paddingTop + chartHeight);
    if (hit) {
      tooltip.textContent = `${hit.item.label}: ${hit.item.value.toLocaleString("en-US")} views`;
      tooltip.style.left = `${hit.x + hit.width / 2}px`;
      tooltip.style.top = `${hit.y}px`;
      tooltip.style.opacity = "1";
    } else {
      tooltip.style.opacity = "0";
    }
  };
  canvas.onmouseleave = () => {
    tooltip.style.opacity = "0";
  };
}

export function renderLineChart(canvas, points) {
  const { ctx, width, height } = setupCanvas(canvas);
  ctx.clearRect(0, 0, width, height);

  const paddingLeft = 44;
  const paddingRight = 12;
  const paddingTop = 16;
  const paddingBottom = 36;
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const maxValue = Math.max(...points.map((point) => point.value), 1);
  const gridLines = 4;

  ctx.strokeStyle = COLOR_GRID;
  ctx.fillStyle = COLOR_TEXT_MUTED;
  ctx.font = "11px -apple-system, sans-serif";
  ctx.lineWidth = 1;

  for (let i = 0; i <= gridLines; i++) {
    const y = paddingTop + (chartHeight / gridLines) * i;
    ctx.beginPath();
    ctx.moveTo(paddingLeft, y);
    ctx.lineTo(width - paddingRight, y);
    ctx.stroke();
    const value = Math.round(maxValue - (maxValue / gridLines) * i);
    ctx.textAlign = "right";
    ctx.fillText(formatAxisValue(value), paddingLeft - 8, y + 3);
  }

  const stepX = points.length > 1 ? chartWidth / (points.length - 1) : 0;
  const coords = points.map((point, index) => ({
    x: paddingLeft + stepX * index,
    y: paddingTop + chartHeight - (point.value / maxValue) * chartHeight,
    point,
  }));

  ctx.beginPath();
  coords.forEach((c, i) => (i === 0 ? ctx.moveTo(c.x, c.y) : ctx.lineTo(c.x, c.y)));
  ctx.lineTo(coords[coords.length - 1]?.x ?? paddingLeft, paddingTop + chartHeight);
  ctx.lineTo(coords[0]?.x ?? paddingLeft, paddingTop + chartHeight);
  ctx.closePath();
  ctx.fillStyle = COLOR_PRIMARY_SOFT;
  ctx.fill();

  ctx.beginPath();
  coords.forEach((c, i) => (i === 0 ? ctx.moveTo(c.x, c.y) : ctx.lineTo(c.x, c.y)));
  ctx.strokeStyle = COLOR_PRIMARY;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.stroke();

  const labelEvery = Math.max(1, Math.ceil(coords.length / 7));
  coords.forEach((c, i) => {
    ctx.fillStyle = COLOR_SURFACE;
    ctx.strokeStyle = COLOR_PRIMARY;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(c.x, c.y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (i % labelEvery === 0 || i === coords.length - 1) {
      ctx.fillStyle = COLOR_TEXT_MUTED;
      ctx.textAlign = "center";
      ctx.fillText(c.point.label, c.x, height - 10);
    }
  });

  const tooltip = attachTooltip(canvas);
  canvas.onmousemove = (event) => {
    const rect = canvas.getBoundingClientRect();
    const mx = event.clientX - rect.left;
    let closest = coords[0];
    let minDist = Infinity;
    for (const c of coords) {
      const dist = Math.abs(c.x - mx);
      if (dist < minDist) {
        minDist = dist;
        closest = c;
      }
    }
    if (closest) {
      tooltip.textContent = `${closest.point.label}: ${closest.point.value.toLocaleString("en-US")} views`;
      tooltip.style.left = `${closest.x}px`;
      tooltip.style.top = `${closest.y}px`;
      tooltip.style.opacity = "1";
    }
  };
  canvas.onmouseleave = () => {
    tooltip.style.opacity = "0";
  };
}

function drawRoundedRectTop(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height);
  ctx.beginPath();
  ctx.moveTo(x, y + height);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.lineTo(x + width - r, y);
  ctx.arcTo(x + width, y, x + width, y + r, r);
  ctx.lineTo(x + width, y + height);
  ctx.closePath();
}

function formatAxisValue(value) {
  if (value >= 1000) return `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`;
  return String(value);
}
