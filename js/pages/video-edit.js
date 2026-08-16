import { initDatabases } from "../db/database-manager.js";
import { requireAuth } from "../utils/session.js";
import { renderLayout } from "../components/layout.js";
import { VideoService } from "../services/video-service.js";
import { CategoryService } from "../services/category-service.js";
import { escapeHtml } from "../utils/dom.js";
import { showToast } from "../utils/toast.js";

if (!requireAuth()) {
  throw new Error("redirecting to login");
}

renderLayout({ active: "videos" });

const videoId = new URLSearchParams(window.location.search).get("id");
const isEditMode = Boolean(videoId);

const formState = document.getElementById("form-state");
const form = document.getElementById("video-form");
const pageTitle = document.getElementById("page-title");
const saveBtn = document.getElementById("save-btn");
const saveBtnText = document.getElementById("save-btn-text");
const thumbnailPreview = document.getElementById("thumbnail-preview");
const thumbnailInput = document.getElementById("thumbnailUrl");

pageTitle.textContent = isEditMode ? "Edit Video" : "Add Video";

function loadCategories(selectedId) {
  const categories = CategoryService.listCategories();
  const select = document.getElementById("categoryId");
  select.innerHTML =
    '<option value="">Uncategorized</option>' +
    categories.map((cat) => `<option value="${cat.id}">${escapeHtml(cat.name)}</option>`).join("");
  if (selectedId) select.value = selectedId;
}

function updateThumbnailPreview(url) {
  if (url) {
    thumbnailPreview.style.backgroundImage = `url("${url.replace(/"/g, "")}")`;
    thumbnailPreview.textContent = "";
  } else {
    thumbnailPreview.style.backgroundImage = "";
    thumbnailPreview.textContent = "No thumbnail";
  }
}

thumbnailInput.addEventListener("input", () => updateThumbnailPreview(thumbnailInput.value.trim()));

function populateForm(video) {
  form.title.value = video.title || "";
  form.description.value = video.description || "";
  form.thumbnailUrl.value = video.thumbnail_url || "";
  form.videoUrl.value = video.video_url || "";
  form.fileSizeBytes.value = video.file_size_bytes ?? 0;
  form.durationSeconds.value = video.duration_seconds ?? 0;
  form.status.value = video.status || "published";
  form.views.value = video.views ?? 0;
  updateThumbnailPreview(video.thumbnail_url || "");
}

function readFormInput() {
  return {
    title: form.title.value.trim(),
    description: form.description.value.trim(),
    thumbnailUrl: form.thumbnailUrl.value.trim(),
    videoUrl: form.videoUrl.value.trim(),
    fileSizeBytes: Number(form.fileSizeBytes.value) || 0,
    durationSeconds: Number(form.durationSeconds.value) || 0,
    categoryId: form.categoryId.value || null,
    status: form.status.value,
    views: Number(form.views.value) || 0,
  };
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  saveBtn.disabled = true;
  saveBtnText.textContent = "Saving…";
  try {
    const input = readFormInput();
    if (isEditMode) {
      await VideoService.updateVideo(Number(videoId), input);
    } else {
      await VideoService.createVideo(input);
    }
    showToast(isEditMode ? "Video updated." : "Video created.", "success");
    window.location.href = "videos.html";
  } catch (error) {
    showToast(error.message, "error");
    saveBtn.disabled = false;
    saveBtnText.textContent = "Save";
  }
});

initDatabases()
  .then(() => {
    if (isEditMode) {
      const video = VideoService.getVideo(Number(videoId));
      loadCategories(video.category_id);
      populateForm(video);
    } else {
      loadCategories(null);
    }
    formState.innerHTML = "";
    form.hidden = false;
  })
  .catch((error) => {
    console.error(error);
    formState.innerHTML = `
      <div class="state-block">
        <span class="state-block__icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>
        </span>
        <div class="state-block__title">${isEditMode ? "Video not found" : "Failed to load form"}</div>
        <div>${error.message || "Please go back and try again."}</div>
      </div>`;
  });
