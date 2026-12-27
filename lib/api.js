"use client";
export async function api(
  path,
  { method = "GET", body, publicRequest = false } = {},
) {
  const headers = {};
  if (!publicRequest) {
    const t = await fetch("/api/auth/token", {
      credentials: "include",
      cache: "no-store",
    });
    if (!t.ok) throw new Error("Please sign in again.");
    const { token } = await t.json();
    if (!token) throw new Error("Session token unavailable.");
    headers.Authorization = "Bearer " + token;
  }
  if (body !== undefined && !(body instanceof FormData))
    headers["Content-Type"] = "application/json";
  const response = await fetch("/api" + path, {
    method,
    headers,
    credentials: "include",
    cache: "no-store",
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
  });
  const data = await response
    .json()
    .catch(() => ({ message: "Server is unavailable." }));
  if (!response.ok) throw new Error(data.message || "Request failed.");
  return data;
}
export const publicApi = (path) => api(path, { publicRequest: true });
export async function uploadImage(file) {
  const form = new FormData();
  form.append("image", file);
  return (await api("/upload", { method: "POST", body: form })).url;
}
export const currency = (n) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(n || 0);
export const date = (n) =>
  n
    ? new Date(n).toLocaleDateString("en-BD", {
        dateStyle: "medium",
        timeZone: "Asia/Dhaka",
      })
    : "—";
export const homeFor = (role) =>
  role === "admin"
    ? "/admin/dashboard"
    : role === "operator"
      ? "/operator/dashboard"
      : "/dashboard";
export const rootFor = (role) =>
  role === "admin"
    ? "/admin"
    : role === "operator"
      ? "/operator"
      : "/dashboard";
