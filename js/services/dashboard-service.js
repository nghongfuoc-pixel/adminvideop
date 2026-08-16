import { VideoRepository } from "../repositories/video-repository.js";
import { formatDateShort, formatMonthShort } from "../utils/format.js";

export const DashboardService = {
  getSummary() {
    const { totalVideos, totalViews, totalStorageBytes } = VideoRepository.getSummary();
    return {
      totalVideos: Number(totalVideos) || 0,
      totalViews: Number(totalViews) || 0,
      totalStorageBytes: Number(totalStorageBytes) || 0,
    };
  },

  getTopVideos(limit = 10) {
    return VideoRepository.getTopByViews(limit).map((row) => ({
      id: row.id,
      label: row.title,
      value: Number(row.views) || 0,
    }));
  },

  getViewsByDay() {
    return VideoRepository.getViewsByDay().map((row) => ({
      label: formatDateShort(row.view_date),
      value: Number(row.views) || 0,
    }));
  },

  getViewsByMonth() {
    return VideoRepository.getViewsByMonth().map((row) => ({
      label: formatMonthShort(row.month),
      value: Number(row.views) || 0,
    }));
  },
};
