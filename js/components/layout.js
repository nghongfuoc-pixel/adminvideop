import { getSession, clearSession } from "../utils/session.js";

const ICONS = {
  dashboard:
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
  videos:
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/></svg>',
  permissions:
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 6v6c0 4.6 3.2 8.4 8 9 4.8-.6 8-4.4 8-9V6z"/><path d="m9 12 2 2 4-4"/></svg>',
  menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  logout:
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>',
};

const NAV_ITEMS = [
  { key: "dashboard", href: "dashboard.html", label: "Dashboard", icon: ICONS.dashboard },
  { key: "videos", href: "videos.html", label: "Videos", icon: ICONS.videos },
  { key: "permissions", href: "permissions.html", label: "Phân quyền", icon: ICONS.permissions, adminOnly: true },
];

function getInitials(name) {
  return String(name || "?")
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function renderLayout({ active, title } = {}) {
  const session = getSession();
  const shell = document.getElementById("app-shell");
  if (!shell || !session) return;

  const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || session.role === "admin");
  const activeItem = NAV_ITEMS.find((item) => item.key === active);

  const navHtml = visibleItems
    .map(
      (item) => `
      <a class="sidebar__link${item.key === active ? " is-active" : ""}" href="${item.href}">
        <span class="sidebar__link-icon">${item.icon}</span>
        <span>${item.label}</span>
      </a>`
    )
    .join("");

  const sidebarHtml = `
    <aside class="sidebar" id="sidebar">
      <div class="sidebar__brand">
        <span class="sidebar__brand-mark">V</span>
        <span>Video Admin</span>
      </div>
      <nav class="sidebar__nav" aria-label="Primary">${navHtml}</nav>
      <div class="sidebar__footer">
        <button class="btn btn--ghost btn--block" id="layout-logout-btn" type="button">
          ${ICONS.logout}
          <span>Logout</span>
        </button>
      </div>
    </aside>`;

  const headerHtml = `
    <header class="app-header">
      <div class="app-header__left">
        <button class="app-header__menu-toggle" id="layout-menu-toggle" type="button" aria-label="Toggle menu">
          ${ICONS.menu}
        </button>
        <h1 class="app-header__title">${title || activeItem?.label || "Video Admin"}</h1>
      </div>
      <div class="app-header__right">
        <div class="app-header__user">
          <span class="app-header__avatar">${getInitials(session.fullName)}</span>
          <div class="app-header__user-info">
            <span class="app-header__user-name">${session.fullName}</span>
            <span class="app-header__user-role">${session.role}</span>
          </div>
        </div>
      </div>
    </header>`;

  shell.insertAdjacentHTML("afterbegin", headerHtml);
  shell.insertAdjacentHTML("afterbegin", sidebarHtml);

  const overlay = document.createElement("div");
  overlay.className = "sidebar__overlay";
  overlay.id = "sidebar-overlay";
  document.body.appendChild(overlay);

  const sidebar = document.getElementById("sidebar");
  const menuToggle = document.getElementById("layout-menu-toggle");
  const logoutBtn = document.getElementById("layout-logout-btn");

  function closeSidebar() {
    sidebar.classList.remove("is-open");
    overlay.classList.remove("is-open");
  }

  menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("is-open");
    overlay.classList.toggle("is-open");
  });
  overlay.addEventListener("click", closeSidebar);

  logoutBtn.addEventListener("click", () => {
    clearSession();
    window.location.href = "login.html";
  });
}
