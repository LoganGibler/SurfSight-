import { httpJson } from "./beachApi";

const API_BASE = "https://surfsight-backend.onrender.com/api";

export type LoginRes = {
  accessToken: string;
  userId: number;
  email: string;
  displayName: string;
};

export async function login(email: string, password: string) {
  return httpJson<LoginRes>(`${API_BASE}/auth/login`, {
    method: "POST",
    credentials: "include",
    body: JSON.stringify({ email, password }),
  });
}

export async function register(
  email: string,
  password: string,
  displayName: string
) {
  return httpJson<LoginRes>(`${API_BASE}/auth/register`, {
    method: "POST",
    credentials: "include",
    body: JSON.stringify({ email, password, displayName }),
  });
}

export async function refresh() {
  return httpJson<{ accessToken: string }>(`${API_BASE}/auth/refresh`, {
    method: "POST",
    credentials: "include",
  });
}

export async function logout() {
  return httpJson<void>(`${API_BASE}/auth/logout`, {
    method: "POST",
    credentials: "include",
  });
}
