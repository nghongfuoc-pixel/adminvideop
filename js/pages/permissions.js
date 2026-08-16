import { initDatabases } from "../db/database-manager.js";
import { requireAuth, getSession } from "../utils/session.js";
import { renderLayout } from "../components/layout.js";
import { UserService } from "../services/user-service.js";
import { escapeHtml } from "../utils/dom.js";
import { formatDate } from "../utils/format.js";
import { showToast, setFlashToast } from "../utils/toast.js";

if (!requireAuth()) {
  throw new Error("redirecting to login");
}

const session = getSession();
if (session.role !== "admin") {
  setFlashToast("Bạn không có quyền truy cập trang Phân quyền.", "error");
  window.location.replace("dashboard.html");
  throw new Error("redirecting to dashboard");
}

renderLayout({ active: "permissions" });

const accountsState = document.getElementById("accounts-state");
const tableWrap = document.getElementById("accounts-table-wrap");
const tbody = document.getElementById("accounts-tbody");

function getInitials(name) {
  return String(name || "?")
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function statusBadgeClass(status) {
  return status === "active" ? "badge--green" : "badge--gray";
}

function renderRows(accounts) {
  tbody.innerHTML = accounts
    .map(
      (account) => `
      <tr>
        <td>
          <div class="user-cell">
            <span class="avatar">${getInitials(account.fullName)}</span>
            <div>
              <div class="user-cell__name">${escapeHtml(account.fullName)}${account.id === session.id ? " (you)" : ""}</div>
              <div class="user-cell__email">${escapeHtml(account.email)}</div>
            </div>
          </div>
        </td>
        <td>
          <select class="role-select" data-account-id="${account.id}" aria-label="Role for ${escapeHtml(account.fullName)}">
            <option value="admin" ${account.role === "admin" ? "selected" : ""}>Admin</option>
            <option value="user" ${account.role === "user" ? "selected" : ""}>User</option>
          </select>
        </td>
        <td><span class="badge badge--dot ${statusBadgeClass(account.status)}">${escapeHtml(account.status)}</span></td>
        <td class="text-muted">${formatDate(account.createdAt)}</td>
      </tr>`
    )
    .join("");
}

function renderAccounts() {
  const accounts = UserService.listAccounts();
  if (!accounts.length) {
    tableWrap.hidden = true;
    accountsState.innerHTML = `
      <div class="state-block">
        <span class="state-block__icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
        </span>
        <div class="state-block__title">No accounts found</div>
      </div>`;
    return;
  }
  accountsState.innerHTML = "";
  tableWrap.hidden = false;
  renderRows(accounts);
}

tbody.addEventListener("change", async (event) => {
  const select = event.target.closest(".role-select");
  if (!select) return;

  const accountId = Number(select.dataset.accountId);
  const newRole = select.value;
  const previousRole = newRole === "admin" ? "user" : "admin";

  try {
    await UserService.updateRole(session, accountId, newRole);
    showToast("Đã cập nhật quyền tài khoản.", "success");
    if (accountId === session.id) {
      showToast("Vai trò của bạn đã thay đổi — hãy đăng nhập lại để cập nhật phiên làm việc.", "warning", 5000);
    }
  } catch (error) {
    select.value = previousRole;
    showToast(error.message, "error");
  }
});

accountsState.innerHTML = '<div class="state-block"><span class="spinner spinner--lg"></span><div>Loading accounts…</div></div>';

initDatabases()
  .then(renderAccounts)
  .catch((error) => {
    console.error(error);
    accountsState.innerHTML = `
      <div class="state-block">
        <span class="state-block__icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>
        </span>
        <div class="state-block__title">Failed to load accounts</div>
      </div>`;
  });
