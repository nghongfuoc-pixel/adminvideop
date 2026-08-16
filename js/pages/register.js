import { initDatabases } from "../db/database-manager.js";
import { AuthService } from "../services/auth-service.js";
import { isAuthenticated } from "../utils/session.js";
import { showToast } from "../utils/toast.js";

if (isAuthenticated()) {
  window.location.replace("dashboard.html");
}

const form = document.getElementById("register-form");
const submitBtn = document.getElementById("register-submit");
const submitText = document.getElementById("register-submit-text");
const errorBox = document.getElementById("register-error");

function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  submitText.textContent = isLoading ? "Creating account…" : "Create account";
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
    await AuthService.register({
      fullName: form.fullName.value,
      email: form.email.value,
      password: form.password.value,
      confirmPassword: form.confirmPassword.value,
    });
    showToast("Account created. Please sign in.", "success");
    window.location.href = "login.html";
  } catch (error) {
    showError(error.message);
    setLoading(false);
  }
});
