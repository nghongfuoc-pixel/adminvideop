const SESSION_KEY = "video_admin_session";

export function getSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setSession(user) {
  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
    })
  );
}

export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

export function isAuthenticated() {
  return getSession() !== null;
}

export function isAdmin() {
  const session = getSession();
  return session?.role === "admin";
}

export function requireAuth() {
  if (!isAuthenticated()) {
    window.location.replace("login.html");
    return false;
  }
  return true;
}
