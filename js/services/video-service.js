import { VideoRepository } from "../repositories/video-repository.js";
import { videosDb } from "../db/database-manager.js";
import { isRequired, isValidUrl, isNonNegativeInteger } from "../utils/validation.js";
import { CONFIG } from "../config.js";

function validateVideoInput(input) {
  if (!isRequired(input.title)) throw new Error("Title is required.");
  if (!isValidUrl(input.thumbnailUrl)) throw new Error("Thumbnail URL is not valid.");
  if (!isValidUrl(input.videoUrl)) throw new Error("Video URL is not valid.");
  if (input.fileSizeBytes !== undefined && !isNonNegativeInteger(input.fileSizeBytes)) {
    throw new Error("File size must be a non-negative number.");
  }
  if (input.durationSeconds !== undefined && !isNonNegativeInteger(input.durationSeconds)) {
    throw new Error("Duration must be a non-negative number.");
  }
}

export const VideoService = {
  listVideos({ search = "", categoryId = null, sortBy = "created_at", sortDir = "DESC", page = 1 } = {}) {
    const { rows, total } = VideoRepository.findAll({
      search: search.trim(),
      categoryId,
      sortBy,
      sortDir,
      page,
      pageSize: CONFIG.pageSize,
    });
    return {
      videos: rows,
      total,
      page,
      pageSize: CONFIG.pageSize,
      totalPages: Math.max(1, Math.ceil(total / CONFIG.pageSize)),
    };
  },

  getVideo(id) {
    const video = VideoRepository.findById(id);
    if (!video) throw new Error("Video not found.");
    return video;
  },

  async createVideo(input) {
    validateVideoInput(input);
    const video = VideoRepository.create(input);
    await videosDb.save();
    return video;
  },

  async updateVideo(id, input) {
    validateVideoInput(input);
    const video = VideoRepository.update(id, input);
    await videosDb.save();
    return video;
  },

  async deleteVideo(id) {
    VideoRepository.softDelete(id);
    await videosDb.save();
  },
};
