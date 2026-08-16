import { videosDb } from "../db/database-manager.js";

export const CategoryRepository = {
  findAll() {
    return videosDb.query("SELECT * FROM categories ORDER BY name ASC");
  },

  findById(id) {
    return videosDb.queryOne("SELECT * FROM categories WHERE id = ?", [id]);
  },
};
