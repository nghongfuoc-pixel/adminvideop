import { initDatabases } from "../db/database-manager.js";
import { requireAuth } from "../utils/session.js";
import { renderLayout } from "../components/layout.js";
import { VideoService } from "../services/video-service.js";
import { CategoryService } from "../services/category-service.js";
import { escapeHtml } from "../utils/dom.js";
import { formatNumber } from "../utils/format.js";
import { showToast } from "../utils/toast.js";
import { confirmDialog } from "../utils/modal.js";

if (!requireAuth()) {
  throw new Error("redirecting to login");
}

renderLayout({ active: "videos" });

const PLACEHOLDER_THUMB =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="40"><rect width="64" height="40" fill="%23e2e8f0"/><path d="M27 14l12 6-12 6z" fill="%2394a3b8"/></svg>'
  );

const state = {
  search: "",
  categoryId: "",
  sortBy: "created_at",
  sortDir: "DESC",
  page: 1,
};

const stateBlock = document.getElementById("videos-state");
const tableWrap = document.getElementById("videos-table-wrap");
const tbody = document.getElementById("videos-tbody");
const footer = document.getElementById("videos-footer");
const footerInfo = document.getElementById("videos-footer-info");
const pagination = document.getElementById("videos-pagination");
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const table = document.querySelector(".data-table");

let searchDebounce = null;

function statusBadgeClass(status) {
  if (status === "published") return "badge--green";
  if (status === "draft") return "badge--amber";
  return "badge--gray";
}

function setState(html) {
  stateBlock.innerHTML = html;
}

function loadCategories() {
  const categories = CategoryService.listCategories();
  categoryFilter.innerHTML =
    '<option value="">All categories</option>' +
    categories.map((cat) => `<option value="${cat.id}">${escapeHtml(cat.name)}</option>`).join("");
}

function renderSortIndicators() {
  document.querySelectorAll(".data-table th.is-sortable").forEach((th) => {
    th.classList.remove("is-active");
    if (th.dataset.sort === state.sortBy) {
      th.classList.add("is-active");
      th.textContent = th.textContent.replace(/ [▲▼]$/, "") + (state.sortDir === "ASC" ? " ▲" : " ▼");
    } else {
      th.textContent = th.textContent.replace(/ [▲▼]$/, "");
    }
  });
}

function renderRows(videos) {
  tbody.innerHTML = videos
    .map(
      (video) => `
      <tr>
        <td>${video.id}</td>
        <td>
          <div class="table-cell-title">
            <img class="table-thumb" src="${video.thumbnail_url ? escapeHtml(video.thumbnail_url) : PLACEHOLDER_THUMB}" alt="" loading="lazy" onerror="this.src='${PLACEHOLDER_THUMB}'" />
            <div>
              <div class="table-cell-title__title">${escapeHtml(video.title)}</div>
              <div class="table-cell-title__meta">${escapeHtml(video.category_name || "Uncategorized")}</div>
            </div>
          </div>
        </td>
        <td class="is-numeric">${formatNumber(video.views)}</td>
        <td><span class="badge badge--dot ${statusBadgeClass(video.status)}">${escapeHtml(video.status)}</span></td>
        <td>
          <div class="row-actions">
            <a class="btn btn--secondary btn--sm" href="video-edit.html?id=${video.id}">Edit</a>
            <button class="btn btn--danger btn--sm" type="button" data-delete-id="${video.id}" data-delete-title="${escapeHtml(video.title)}">Delete</button>
          </div>
        </td>
      </tr>`
    )
    .join("");
}

function renderPagination(page, totalPages) {
  if (totalPages <= 1) {
    pagination.innerHTML = "";
    return;
  }
  const buttons = [];
  buttons.push(`<button class="pagination__btn" data-page="${page - 1}" ${page === 1 ? "disabled" : ""}>‹</button>`);

  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, start + 4);
  for (let i = start; i <= end; i++) {
    buttons.push(`<button class="pagination__btn${i === page ? " is-active" : ""}" data-page="${i}">${i}</button>`);
  }

  buttons.push(`<button class="pagination__btn" data-page="${page + 1}" ${page === totalPages ? "disabled" : ""}>›</button>`);
  pagination.innerHTML = buttons.join("");
}

function fetchAndRender() {
  const result = VideoService.listVideos({
    search: state.search,
    categoryId: state.categoryId || null,
    sortBy: state.sortBy,
    sortDir: state.sortDir,
    page: state.page,
  });

  renderSortIndicators();

  if (!result.total) {
    tableWrap.hidden = true;
    footer.hidden = true;
    const isFiltered = state.search || state.categoryId;
    setState(`
      <div class="state-block">
        <span class="state-block__icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/></svg>
        </span>
        <div class="state-block__title">${isFiltered ? "No matching videos" : "No videos yet"}</div>
        <div>${isFiltered ? "Try a different search or filter." : "Click “Add Video” to create your first video."}</div>
      </div>`);
    return;
  }

  setState("");
  tableWrap.hidden = false;
  footer.hidden = false;
  renderRows(result.videos);
  renderPagination(result.page, result.totalPages);

  const from = (result.page - 1) * result.pageSize + 1;
  const to = Math.min(result.page * result.pageSize, result.total);
  footerInfo.textContent = `Showing ${from}–${to} of ${result.total} videos`;
}

searchInput.addEventListener("input", () => {
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(() => {
    state.search = searchInput.value.trim();
    state.page = 1;
    fetchAndRender();
  }, 300);
});

categoryFilter.addEventListener("change", () => {
  state.categoryId = categoryFilter.value;
  state.page = 1;
  fetchAndRender();
});

table.addEventListener("click", (event) => {
  const th = event.target.closest("th.is-sortable");
  if (!th) return;
  const column = th.dataset.sort;
  if (state.sortBy === column) {
    state.sortDir = state.sortDir === "ASC" ? "DESC" : "ASC";
  } else {
    state.sortBy = column;
    state.sortDir = "ASC";
  }
  fetchAndRender();
});

pagination.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-page]");
  if (!btn || btn.disabled) return;
  state.page = Number(btn.dataset.page);
  fetchAndRender();
});

tbody.addEventListener("click", async (event) => {
  const btn = event.target.closest("[data-delete-id]");
  if (!btn) return;
  const id = Number(btn.dataset.deleteId);
  const title = btn.dataset.deleteTitle;

  const confirmed = await confirmDialog({
    title: "Delete this video?",
    message: `"${title}" will be removed from the video list. This action can be reversed only by an administrator.`,
    confirmText: "Delete",
  });
  if (!confirmed) return;

  try {
    await VideoService.deleteVideo(id);
    showToast("Video deleted.", "success");
    fetchAndRender();
  } catch (error) {
    showToast(error.message, "error");
  }
});

setState('<div class="state-block"><span class="spinner spinner--lg"></span><div>Loading videos…</div></div>');

initDatabases()
  .then(() => {
    loadCategories();
    fetchAndRender();
  })
  .catch((error) => {
    console.error(error);
    setState(`
      <div class="state-block">
        <span class="state-block__icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>
        </span>
        <div class="state-block__title">Failed to load videos</div>
        <div>Please reload the page and try again.</div>
      </div>`);
  });
