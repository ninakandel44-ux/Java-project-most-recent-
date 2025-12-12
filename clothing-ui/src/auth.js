// src/auth.js
const KEY = "currentUser";

export function saveUser(u) {
  localStorage.setItem(KEY, JSON.stringify(u));
}
export function getUser() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}
export function logout() {
  localStorage.removeItem(KEY);
}
export function isAdmin() {
  const u = getUser();
  return u && u.role === "ADMIN";
}
export function requireUser() {
  const u = getUser();
  if (!u) throw new Error("Not logged in");
  return u;
}
