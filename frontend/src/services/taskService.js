import api from "./api";

export const taskService = {
  list: (projectId) => api.get(`/tasks/${projectId}`),
  getById: (projectId, taskId) =>
    api.get(`/tasks/${projectId}/t/${taskId}`),
  create: (projectId, payload, files = []) => {
    const formData = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        formData.append(key, value);
      }
    });
    files.forEach((file) => formData.append("attachments", file));
    return api.post(`/tasks/${projectId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  update: (projectId, taskId, payload) =>
    api.put(`/tasks/${projectId}/t/${taskId}`, payload),
  remove: (projectId, taskId) =>
    api.delete(`/tasks/${projectId}/t/${taskId}`),
  createSubtask: (projectId, taskId, payload) =>
    api.post(`/tasks/${projectId}/t/${taskId}/subtasks`, payload),
  updateSubtask: (projectId, subTaskId, payload) =>
    api.put(`/tasks/${projectId}/st/${subTaskId}`, payload),
  removeSubtask: (projectId, subTaskId) =>
    api.delete(`/tasks/${projectId}/st/${subTaskId}`),
};
