import api from "./api";

export const noteService = {
  list: (projectId) => api.get(`/notes/${projectId}`),
  getById: (projectId, noteId) =>
    api.get(`/notes/${projectId}/n/${noteId}`),
  create: (projectId, payload) => api.post(`/notes/${projectId}`, payload),
  update: (projectId, noteId, payload) =>
    api.put(`/notes/${projectId}/n/${noteId}`, payload),
  remove: (projectId, noteId) =>
    api.delete(`/notes/${projectId}/n/${noteId}`),
};
