import { initDatabases } from "../db/database-manager.js";
import { AuthService } from "../services/auth-service.js";
import { isAuthenticated } from "../utils/session.js";

if (isAuthenticated()) {
  window.location.replace("dashboard.html");
}

const form = document.getElementById("login-form");
const submitBtn = document.getElementById("login-submit");
const submitText = document.getElementById("login-submit-text");
const errorBox = document.getElementById("login-error");

function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  submitText.textContent = isLoading ? "Signing in…" : "Sign in";
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

initDatabases().catch(() => showError("Failed to initialize local database. Please reload the page."));

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorBox.hidden = true;
  setLoading(true);
  try {
    await AuthService.login(form.email.value, form.password.value);
    window.location.href = "dashboard.html";
  } catch (error) {
    showError(error.message);
    setLoading(false);
  }
});
