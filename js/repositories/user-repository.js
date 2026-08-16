import { usersDb } from "../db/database-manager.js";
import { nowIso } from "../utils/format.js";

export const UserRepository = {
  findByEmail(email) {
    return usersDb.queryOne("SELECT * FROM users WHERE email = ?", [email]);
  },

  findById(id) {
    return usersDb.queryOne("SELECT * FROM users WHERE id = ?", [id]);
  },

  findAll() {
    return usersDb.query("SELECT * FROM users ORDER BY created_at ASC");
  },

  create({ email, passwordHash, fullName, role = "user" }) {
    const timestamp = nowIso();
    const { lastInsertRowId } = usersDb.execute(
      `INSERT INTO users (email, password_hash, full_name, role, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'active', ?, ?)`,
      [email, passwordHash, fullName, role, timestamp, timestamp]
    );
    return this.findById(lastInsertRowId);
  },

  updateLastLogin(id) {
    usersDb.execute("UPDATE users SET last_login_at = ?, updated_at = ? WHERE id = ?", [nowIso(), nowIso(), id]);
  },

  updateRole(id, role) {
    usersDb.execute("UPDATE users SET role = ?, updated_at = ? WHERE id = ?", [role, nowIso(), id]);
    return this.findById(id);
  },

  createPasswordResetToken(userId, tokenHash, expiresAt) {
    usersDb.execute(
      `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at, created_at)
       VALUES (?, ?, ?, ?)`,
      [userId, tokenHash, expiresAt, nowIso()]
    );
  },

  findValidResetToken(userId, tokenHash) {
    return usersDb.queryOne(
      `SELECT * FROM password_reset_tokens
       WHERE user_id = ? AND token_hash = ? AND used_at IS NULL AND expires_at > ?
       ORDER BY id DESC LIMIT 1`,
      [userId, tokenHash, nowIso()]
    );
  },

  markResetTokenUsed(tokenId) {
    usersDb.execute("UPDATE password_reset_tokens SET used_at = ? WHERE id = ?", [nowIso(), tokenId]);
  },

  updatePassword(id, passwordHash) {
    usersDb.execute("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?", [passwordHash, nowIso(), id]);
  },
};
