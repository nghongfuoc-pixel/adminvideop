import { videosDb } from "../db/database-manager.js";
import { nowIso } from "../utils/format.js";

const SORTABLE_COLUMNS = new Set(["id", "title", "views", "created_at", "file_size_bytes"]);

export const VideoRepository = {
  findAll({ search = "", categoryId = null, statusFilter = null, sortBy = "created_at", sortDir = "DESC", page = 1, pageSize = 8 } = {}) {
    const column = SORTABLE_COLUMNS.has(sortBy) ? sortBy : "created_at";
    const direction = sortDir === "ASC" ? "ASC" : "DESC";

    const where = ["v.status != 'deleted'"];
    const params = [];

    if (search) {
      where.push("v.title LIKE ?");
      params.push(`%${search}%`);
    }
    if (categoryId) {
      where.push("v.category_id = ?");
      params.push(categoryId);
    }
    if (statusFilter) {
      where.push("v.status = ?");
      params.push(statusFilter);
    }

    const whereClause = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const total = videosDb.queryOne(`SELECT COUNT(*) AS count FROM videos v ${whereClause}`, params).count;

    const offset = (Math.max(page, 1) - 1) * pageSize;
    const rows = videosDb.query(
      `SELECT v.*, c.name AS category_name
       FROM videos v
       LEFT JOIN categories c ON c.id = v.category_id
       ${whereClause}
       ORDER BY v.${column} ${direction}
       LIMIT ? OFFSET ?`,
      [...params, pageSize, offset]
    );

    return { rows, total };
  },

  findById(id) {
    return videosDb.queryOne(
      `SELECT v.*, c.name AS category_name
       FROM videos v LEFT JOIN categories c ON c.id = v.category_id
       WHERE v.id = ?`,
      [id]
    );
  },

  create(video) {
    const timestamp = nowIso();
    const { lastInsertRowId } = videosDb.execute(
      `INSERT INTO videos
        (title, description, thumbnail_url, video_url, file_size_bytes, duration_seconds, views, status, category_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        video.title,
        video.description || null,
        video.thumbnailUrl || null,
        video.videoUrl || null,
        video.fileSizeBytes || 0,
        video.durationSeconds || 0,
        video.views || 0,
        video.status || "published",
        video.categoryId || null,
        timestamp,
        timestamp,
      ]
    );
    return this.findById(lastInsertRowId);
  },

  update(id, video) {
    videosDb.execute(
      `UPDATE videos SET
        title = ?, description = ?, thumbnail_url = ?, video_url = ?,
        file_size_bytes = ?, duration_seconds = ?, views = ?, status = ?, category_id = ?, updated_at = ?
       WHERE id = ?`,
      [
        video.title,
        video.description || null,
        video.thumbnailUrl || null,
        video.videoUrl || null,
        video.fileSizeBytes || 0,
        video.durationSeconds || 0,
        video.views || 0,
        video.status || "published",
        video.categoryId || null,
        nowIso(),
        id,
      ]
    );
    return this.findById(id);
  },

  softDelete(id) {
    videosDb.execute("UPDATE videos SET status = 'deleted', updated_at = ? WHERE id = ?", [nowIso(), id]);
  },

  getSummary() {
    const row = videosDb.queryOne(
      `SELECT
         COUNT(*) AS totalVideos,
         COALESCE(SUM(views), 0) AS totalViews,
         COALESCE(SUM(file_size_bytes), 0) AS totalStorageBytes
       FROM videos
       WHERE status != 'deleted'`
    );
    return row || { totalVideos: 0, totalViews: 0, totalStorageBytes: 0 };
  },

  getTopByViews(limit = 10) {
    return videosDb.query(
      `SELECT id, title, views FROM videos WHERE status != 'deleted' ORDER BY views DESC LIMIT ?`,
      [limit]
    );
  },

  getViewsByDay() {
    return videosDb.query(
      `SELECT view_date, SUM(view_count) AS views
       FROM video_view_stats
       GROUP BY view_date
       ORDER BY view_date ASC`
    );
  },

  getViewsByMonth() {
    return videosDb.query(
      `SELECT substr(view_date, 1, 7) AS month, SUM(view_count) AS views
       FROM video_view_stats
       GROUP BY substr(view_date, 1, 7)
       ORDER BY month ASC`
    );
  },
};
