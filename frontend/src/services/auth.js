import api from "./api";

export const loginRequest = async (credentials) => {
  const res = await api.post("/login", credentials);
  return res.data;
};

export const logoutRequest = async () => {
  const res = await api.post("/logout");
  return res.data;
};
