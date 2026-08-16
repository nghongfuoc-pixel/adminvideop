import { UserRepository } from "../repositories/user-repository.js";
import { usersDb } from "../db/database-manager.js";

const VALID_ROLES = new Set(["admin", "user"]);

export const UserService = {
  listAccounts() {
    return UserRepository.findAll().map((user) => ({
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
      status: user.status,
      createdAt: user.created_at,
      lastLoginAt: user.last_login_at,
    }));
  },

  async updateRole(actor, targetUserId, newRole) {
    if (!actor || actor.role !== "admin") {
      throw new Error("Only admin accounts can change roles.");
    }
    if (!VALID_ROLES.has(newRole)) {
      throw new Error("Invalid role.");
    }

    const target = UserRepository.findById(targetUserId);
    if (!target) throw new Error("Account not found.");

    if (target.role === "admin" && newRole !== "admin") {
      const admins = UserRepository.findAll().filter((user) => user.role === "admin");
      if (admins.length <= 1) {
        throw new Error("Cannot remove the last remaining admin.");
      }
    }

    const updated = UserRepository.updateRole(targetUserId, newRole);
    await usersDb.save();
    return updated;
  },
};
