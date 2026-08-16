import { initDatabases } from "../db/database-manager.js";
import { AuthService } from "../services/auth-service.js";
import { isAuthenticated } from "../utils/session.js";
import { showToast } from "../utils/toast.js";

if (isAuthenticated()) {
  window.location.replace("dashboard.html");
}

const stepRequest = document.getElementById("step-request");
const stepReset = document.getElementById("step-reset");

const requestForm = document.getElementById("request-form");
const requestSubmitBtn = document.getElementById("request-submit");
const requestSubmitText = document.getElementById("request-submit-text");
const requestError = document.getElementById("request-error");

const resetForm = document.getElementById("reset-form");
const resetSubmitBtn = document.getElementById("reset-submit");
const resetSubmitText = document.getElementById("reset-submit-text");
const resetError = document.getElementById("reset-error");

let pendingReset = null;

initDatabases().catch(() => {
  requestError.textContent = "Failed to initialize local database. Please reload the page.";
  requestError.hidden = false;
});

requestForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  requestError.hidden = true;
  requestSubmitBtn.disabled = true;
  requestSubmitText.textContent = "Generating link…";
  try {
    pendingReset = await AuthService.requestPasswordReset(requestForm.email.value);
    stepRequest.hidden = true;
    stepReset.hidden = false;
  } catch (error) {
    requestError.textContent = error.message;
    requestError.hidden = false;
  } finally {
    requestSubmitBtn.disabled = false;
    requestSubmitText.textContent = "Send reset link";
  }
});

resetForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  resetError.hidden = true;
  resetSubmitBtn.disabled = true;
  resetSubmitText.textContent = "Resetting…";
  try {
    await AuthService.resetPassword({
      userId: pendingReset.userId,
      token: pendingReset.token,
      newPassword: resetForm.newPassword.value,
      confirmPassword: resetForm.confirmPassword.value,
    });
    showToast("Password reset. Please sign in with your new password.", "success");
    window.location.href = "login.html";
  } catch (error) {
    resetError.textContent = error.message;
    resetError.hidden = false;
  } finally {
    resetSubmitBtn.disabled = false;
    resetSubmitText.textContent = "Reset password";
  }
});
