import { initDatabases } from "../db/database-manager.js";
import { requireAuth } from "../utils/session.js";
import { renderLayout } from "../components/layout.js";
import { DashboardService } from "../services/dashboard-service.js";
import { formatNumber, formatBytes } from "../utils/format.js";
import { renderBarChart, renderLineChart } from "../utils/charts.js";
import { showToast, consumeFlashToast } from "../utils/toast.js";

if (!requireAuth()) {
  throw new Error("redirecting to login");
}

renderLayout({ active: "dashboard" });
consumeFlashToast();

const topVideosState = document.getElementById("top-videos-state");
const topVideosCanvas = document.getElementById("top-videos-chart");
const viewsChartState = document.getElementById("views-chart-state");
const viewsCanvas = document.getElementById("views-chart");
const rangeTabs = document.getElementById("views-range-tabs");

let currentRange = "day";
let resizeTimer = null;

function setStateBlock(container, { icon, title, message }) {
  container.innerHTML = `
    <div class="state-block">
      <span class="state-block__icon">${icon}</span>
      <div class="state-block__title">${title}</div>
      <div>${message}</div>
    </div>`;
}

function renderTopVideos() {
  const items = DashboardService.getTopVideos(10);
  if (!items.length) {
    topVideosCanvas.hidden = true;
    setStateBlock(topVideosState, {
      icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/></svg>',
      title: "No videos yet",
      message: "Add videos to see the top performers chart.",
    });
    return;
  }
  topVideosState.innerHTML = "";
  topVideosCanvas.hidden = false;
  renderBarChart(topVideosCanvas, items);
}

function renderViewsChart() {
  const items = currentRange === "day" ? DashboardService.getViewsByDay() : DashboardService.getViewsByMonth();
  if (!items.length) {
    viewsCanvas.hidden = true;
    setStateBlock(viewsChartState, {
      icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>',
      title: "No view history",
      message: "View statistics will appear here once available.",
    });
    return;
  }
  viewsChartState.innerHTML = "";
  viewsCanvas.hidden = false;
  renderLineChart(viewsCanvas, items);
}

function renderAll() {
  const summary = DashboardService.getSummary();
  document.getElementById("stat-total-videos").textContent = formatNumber(summary.totalVideos);
  document.getElementById("stat-total-views").textContent = formatNumber(summary.totalViews);
  document.getElementById("stat-total-storage").textContent = formatBytes(summary.totalStorageBytes);
  renderTopVideos();
  renderViewsChart();
}

rangeTabs.addEventListener("click", (event) => {
  const btn = event.target.closest(".chart-tab");
  if (!btn) return;
  currentRange = btn.dataset.range;
  [...rangeTabs.children].forEach((tab) => tab.classList.toggle("is-active", tab === btn));
  renderViewsChart();
});

window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (!topVideosCanvas.hidden) renderTopVideos();
    if (!viewsCanvas.hidden) renderViewsChart();
  }, 150);
});

initDatabases()
  .then(renderAll)
  .catch((error) => {
    console.error(error);
    showToast("Failed to load dashboard data.", "error");
  });
