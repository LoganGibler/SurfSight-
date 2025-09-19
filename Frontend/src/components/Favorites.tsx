import React, { useEffect, useMemo, useState } from "react";
import {
  getFavoritesByUser,
  // createFavorite,
  updateFavorite,
  deleteFavorite,
  type FavoriteDto,
} from "../api/favoritesApi";

type LatLon = { lat: number; lon: number } | null;

type Props = {
  userId: number;
  picked?: LatLon;
  onSelectFavorite?: (lat: number, lon: number) => void;
  className?: string;
  reloadKey?: number;
  searchQuery?: string;
};

type EditingRow = {
  id: number;
  beachName: string;
  latitude: string;
  longitude: string;
};

const toFixed = (n: number | string, places = 4) => Number(n).toFixed(places);
const parseNum = (s: string) => (Number.isFinite(Number(s)) ? Number(s) : null);

const Favorites: React.FC<Props> = ({
  userId,
  onSelectFavorite,
  className,
  reloadKey,
  searchQuery = "",
}) => {
  const [items, setItems] = useState<FavoriteDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [editing, setEditing] = useState<EditingRow | null>(null);
  const editingId = useMemo(() => editing?.id ?? null, [editing]);

  useEffect(() => {
    let abort = false;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const data = await getFavoritesByUser(userId);
        if (abort) return;
        data.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setItems(data);
      } catch (e: any) {
        if (abort) return;
        setErr(e.message || "Failed to load favorites");
      } finally {
        if (!abort) setLoading(false);
      }
    })();
    return () => {
      abort = true;
    };
  }, [userId, reloadKey]);

  const startEdit = (f: FavoriteDto) =>
    setEditing({
      id: f.id,
      beachName: f.beachName,
      latitude: String(f.latitude),
      longitude: String(f.longitude),
    });

  const cancelEdit = () => setEditing(null);

  const saveEdit = async () => {
    if (!editing) return;
    const latNum = parseNum(editing.latitude);
    const lonNum = parseNum(editing.longitude);
    if (!editing.beachName || latNum === null || lonNum === null) {
      setErr(
        "Please provide valid values for beach name, latitude, and longitude."
      );
      return;
    }
    try {
      const updated = await updateFavorite(editing.id, {
        beachName: editing.beachName.trim(),
        latitude: latNum,
        longitude: lonNum,
      });
      setItems((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setEditing(null);
    } catch (e: any) {
      setErr(e.message || "Failed to update favorite");
    }
  };

  const handleDelete = async (id: number) => {
    setErr(null);
    const snapshot = items;
    setItems((prev) => prev.filter((p) => p.id !== id));
    try {
      await deleteFavorite(id);
    } catch (e: any) {
      setErr(e.message || "Failed to delete favorite");
      setItems(snapshot);
    }
  };

  const filtered = React.useMemo(() => {
    if (!searchQuery) return items;
    const s = searchQuery.toLowerCase().trim();
    return items.filter(
      (f) =>
        f.beachName.toLowerCase().includes(s) ||
        `${f.latitude},${f.longitude}`.includes(s)
    );
  }, [items, searchQuery]);

  const hasQuery = searchQuery.trim().length > 0;
  const list = filtered;

  return (
    <div
      className={`rounded-2xl sm:ml-12 sm:mr-10 text-white ml-1.5 lg:ml-0 lg:mr-0 shadow-sm px-3 py-2 ${
        className ?? ""
      }`}
    >
      <h2 className="text-[18px] lg:ml-2 lg:text-[22px] font-bold mb-3">
        Your Favorites {hasQuery ? `(${list.length})` : ""}
      </h2>

      {err && (
        <div className="mb-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
          {err}
        </div>
      )}

      {loading ? (
        <div className="text-sm text-stone-500">Loading favorites…</div>
      ) : list.length === 0 ? (
        <div className="text-sm text-stone-600">
          No favorites yet. Add one above!
        </div>
      ) : (
        <ul className="space-y-1">
          {list.map((f) => {
            const isEditing = editingId === f.id;
            return (
              <li
                key={f.id}
                className="border bg-stone-100 text-black rounded-2xl px-3 py-2 flex flex-col md:flex-row md:items-center gap-2"
              >
                {!isEditing ? (
                  <div className="flex-1">
                    <div className="font-medium">{f.beachName}</div>
                    <div className="text-xs text-stone-600">
                      {toFixed(f.latitude)}, {toFixed(f.longitude)} — saved{" "}
                      {new Date(f.createdAt).toLocaleString()}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-2">
                    <input
                      className="border rounded-xl px-3 py-2"
                      value={editing!.beachName}
                      onChange={(e) =>
                        setEditing(
                          (s) => s && { ...s, beachName: e.target.value }
                        )
                      }
                    />
                    <input
                      className="border rounded-xl px-3 py-2"
                      value={editing!.latitude}
                      onChange={(e) =>
                        setEditing(
                          (s) => s && { ...s, latitude: e.target.value }
                        )
                      }
                    />
                    <input
                      className="border rounded-xl px-3 py-2"
                      value={editing!.longitude}
                      onChange={(e) =>
                        setEditing(
                          (s) => s && { ...s, longitude: e.target.value }
                        )
                      }
                    />
                  </div>
                )}

                <div className="flex items-center gap-2 md:ml-auto">
                  {!isEditing ? (
                    <>
                      {onSelectFavorite && (
                        <button
                          className="text-xs px-3 py-1 rounded-xl border hover:bg-stone-50 hover:cursor-pointer bg-zinc-800 text-stone-100 hover:text-black hover:border-black"
                          onClick={() =>
                            onSelectFavorite(f.latitude, f.longitude)
                          }
                          title="Center map here"
                        >
                          View
                        </button>
                      )}
                      <button
                        className="text-xs px-3 py-1 rounded-xl border hover:bg-stone-50 hover:cursor-pointer bg-zinc-800 text-stone-100 hover:text-black hover:border-black"
                        onClick={() => startEdit(f)}
                      >
                        Edit
                      </button>
                      <button
                        className="text-xs px-3 py-1 rounded-xl border border-red-60 hover:bg-red-50 hover:cursor-pointer text-stone-100 bg-zinc-800 hover:text-black hover:border-black"
                        onClick={() => handleDelete(f.id)}
                      >
                        Delete
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="text-xs px-3 py-1 rounded-xl border hover:bg-stone-50"
                        onClick={saveEdit}
                      >
                        Save
                      </button>
                      <button
                        className="text-xs px-3 py-1 rounded-xl border hover:bg-stone-50"
                        onClick={cancelEdit}
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default Favorites;
