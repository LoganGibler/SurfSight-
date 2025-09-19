import { httpJson } from "./beachApi"; 

const API_BASE = "https://surfsight-backend.onrender.com/api";

export type FavoriteDto = {
  id: number;
  userId: number;
  beachName: string;
  latitude: number;
  longitude: number;
  createdAt: string;
};

export type CreateFavoriteRequest = {
  userId: number;
  beachName: string;
  latitude: number;
  longitude: number;
};

export type UpdateFavoriteRequest = Partial<{
  beachName: string;
  latitude: number;
  longitude: number;
}>;


export async function getFavoritesByUser(
  userId: number,
  opts?: { signal?: AbortSignal }
) {
  return httpJson<FavoriteDto[]>(`${API_BASE}/favorites/by-user/${userId}`, {
    signal: opts?.signal,
  });
}


export async function createFavorite(req: CreateFavoriteRequest) {
  return httpJson<FavoriteDto>(`${API_BASE}/favorites`, {
    method: "POST",
    body: JSON.stringify(req),
  });
}


export async function updateFavorite(
  favoriteId: number,
  req: UpdateFavoriteRequest
) {
  return httpJson<FavoriteDto>(`${API_BASE}/favorites/${favoriteId}`, {
    method: "PUT",
    body: JSON.stringify(req),
  });
}


export async function deleteFavorite(favoriteId: number) {
  return httpJson<void>(`${API_BASE}/favorites/${favoriteId}`, {
    method: "DELETE",
  });
}


export async function deleteFavoriteByCoords(
  userId: number,
  latitude: number,
  longitude: number
) {
  const url = `${API_BASE}/favorites?userId=${userId}&latitude=${latitude}&longitude=${longitude}`;
  return httpJson<void>(url, { method: "DELETE" });
}
