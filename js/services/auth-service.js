import { UserRepository } from "../repositories/user-repository.js";
import { usersDb } from "../db/database-manager.js";
import { hashPassword, verifyPassword, generateToken, hashToken } from "../utils/crypto.js";
import { isValidEmail, isValidPassword, isRequired } from "../utils/validation.js";
import { setSession, clearSession, getSession } from "../utils/session.js";

const RESET_TOKEN_TTL_MINUTES = 15;

export const AuthService = {
  async login(email, password) {
    if (!isValidEmail(email) || !isRequired(password)) {
      throw new Error("Enter a valid email and password.");
    }

    const user = UserRepository.findByEmail(email.trim().toLowerCase());
    if (!user) {
      throw new Error("Incorrect email or password.");
    }
    if (user.status !== "active") {
      throw new Error("This account has been disabled.");
    }

    const isMatch = await verifyPassword(password, user.password_hash);
    if (!isMatch) {
      throw new Error("Incorrect email or password.");
    }

    UserRepository.updateLastLogin(user.id);
    await usersDb.save();
    setSession(user);
    return user;
  },

  async register({ fullName, email, password, confirmPassword }) {
    if (!isRequired(fullName)) throw new Error("Full name is required.");
    if (!isValidEmail(email)) throw new Error("Enter a valid email address.");
    if (!isValidPassword(password)) throw new Error("Password must be at least 8 characters.");
    if (password !== confirmPassword) throw new Error("Passwords do not match.");

    const normalizedEmail = email.trim().toLowerCase();
    const existing = UserRepository.findByEmail(normalizedEmail);
    if (existing) throw new Error("An account with this email already exists.");

    const passwordHash = await hashPassword(password);
    const user = UserRepository.create({
      email: normalizedEmail,
      passwordHash,
      fullName: fullName.trim(),
      role: "user",
    });

    await usersDb.save();
    return user;
  },

  logout() {
    clearSession();
  },

  async requestPasswordReset(email) {
    if (!isValidEmail(email)) throw new Error("Enter a valid email address.");
    const user = UserRepository.findByEmail(email.trim().toLowerCase());
    if (!user) {
      throw new Error("No account found with this email.");
    }

    const token = generateToken();
    const tokenHash = await hashToken(token);
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * 60 * 1000).toISOString();
    UserRepository.createPasswordResetToken(user.id, tokenHash, expiresAt);
    await usersDb.save();

    // Frontend-only demo: no mail server exists, so the token is handed back
    // directly instead of being emailed, and consumed in the same session.
    return { userId: user.id, token };
  },

  async resetPassword({ userId, token, newPassword, confirmPassword }) {
    if (!isValidPassword(newPassword)) throw new Error("Password must be at least 8 characters.");
    if (newPassword !== confirmPassword) throw new Error("Passwords do not match.");

    const tokenHash = await hashToken(token);
    const record = UserRepository.findValidResetToken(userId, tokenHash);
    if (!record) throw new Error("This reset link is invalid or has expired.");

    const passwordHash = await hashPassword(newPassword);
    UserRepository.updatePassword(userId, passwordHash);
    UserRepository.markResetTokenUsed(record.id);
    await usersDb.save();
  },

  getCurrentUser() {
    return getSession();
  },
};
