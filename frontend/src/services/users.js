import api from "./api";

export const getUsers = () => api.get("/users");
export const getUser = (id) => api.get(`/users/${id}`);
export const createUser = (data) => api.post("/users", data);
export const updateUser = (id, data) => api.put(`/users/${id}`, data);
export const deleteUser = (id) => api.delete(`/users/${id}`);
export const assignUserRoles = (id, roles) => api.post(`/users/${id}/roles`, { roles });
export const assignUserPermissions = (id, permissions) => api.post(`/users/${id}/permissions`, { permissions });

