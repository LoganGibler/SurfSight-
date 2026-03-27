import React, { useEffect, useMemo, useState } from "react";
import {
  getFavoritesByUser,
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
    return () => { abort = true; };
  }, [userId, reloadKey]);

  const startEdit = (f: FavoriteDto) =>
    setEditing({ id: f.id, beachName: f.beachName, latitude: String(f.latitude), longitude: String(f.longitude) });

  const cancelEdit = () => setEditing(null);

  const saveEdit = async () => {
    if (!editing) return;
    const latNum = parseNum(editing.latitude);
    const lonNum = parseNum(editing.longitude);
    if (!editing.beachName || latNum === null || lonNum === null) {
      setErr("Please provide valid values for beach name, latitude, and longitude.");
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
      (f) => f.beachName.toLowerCase().includes(s) || `${f.latitude},${f.longitude}`.includes(s)
    );
  }, [items, searchQuery]);

  const hasQuery = searchQuery.trim().length > 0;
  const list = filtered;

  return (
    <div className={`rounded-2xl sm:ml-12 sm:mr-10 lg:ml-0 lg:mr-0 px-3 py-2 ${className ?? ""}`}>
      <h2 className="text-[18px] lg:ml-2 lg:text-[20px] font-bold mb-3 text-slate-100">
        Your Favorites{hasQuery ? <span className="text-sm font-normal text-slate-400 ml-2">({list.length})</span> : null}
      </h2>

      {err && (
        <div className="mb-3 text-sm text-red-400 bg-red-900/20 border border-red-800/40 rounded-xl px-3 py-2">
          {err}
        </div>
      )}

      {loading ? (
        <div className="text-sm text-slate-500">Loading favorites…</div>
      ) : list.length === 0 ? (
        <div className="text-sm text-slate-500">No favorites yet. Add one above!</div>
      ) : (
        <ul className="space-y-1.5">
          {list.map((f) => {
            const isEditing = editingId === f.id;
            return (
              <li
                key={f.id}
                className="border border-cyan-900/40 bg-slate-800/50 rounded-2xl px-3 py-2.5 flex flex-col md:flex-row md:items-center gap-2"
              >
                {!isEditing ? (
                  <div className="flex-1">
                    <div className="font-medium text-slate-100">{f.beachName}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {toFixed(f.latitude)}, {toFixed(f.longitude)} · saved {new Date(f.createdAt).toLocaleString()}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-2">
                    <input
                      className="border border-cyan-800/50 rounded-xl px-3 py-1.5 bg-slate-800 text-slate-100 text-sm outline-none focus:ring-1 focus:ring-cyan-500"
                      value={editing!.beachName}
                      onChange={(e) => setEditing((s) => s && { ...s, beachName: e.target.value })}
                    />
                    <input
                      className="border border-cyan-800/50 rounded-xl px-3 py-1.5 bg-slate-800 text-slate-100 text-sm outline-none focus:ring-1 focus:ring-cyan-500"
                      value={editing!.latitude}
                      onChange={(e) => setEditing((s) => s && { ...s, latitude: e.target.value })}
                    />
                    <input
                      className="border border-cyan-800/50 rounded-xl px-3 py-1.5 bg-slate-800 text-slate-100 text-sm outline-none focus:ring-1 focus:ring-cyan-500"
                      value={editing!.longitude}
                      onChange={(e) => setEditing((s) => s && { ...s, longitude: e.target.value })}
                    />
                  </div>
                )}

                <div className="flex items-center gap-2 md:ml-auto">
                  {!isEditing ? (
                    <>
                      {onSelectFavorite && (
                        <button
                          className="text-xs px-3 py-1.5 rounded-xl border border-cyan-700/50 bg-cyan-900/30 text-cyan-300 hover:bg-cyan-800/50 hover:text-white transition-colors cursor-pointer"
                          onClick={() => onSelectFavorite(f.latitude, f.longitude)}
                          title="Center map here"
                        >
                          View
                        </button>
                      )}
                      <button
                        className="text-xs px-3 py-1.5 rounded-xl border border-slate-600/50 bg-slate-700/40 text-slate-300 hover:bg-slate-600/50 hover:text-white transition-colors cursor-pointer"
                        onClick={() => startEdit(f)}
                      >
                        Edit
                      </button>
                      <button
                        className="text-xs px-3 py-1.5 rounded-xl border border-red-800/40 bg-red-900/20 text-red-400 hover:bg-red-900/40 hover:text-red-300 transition-colors cursor-pointer"
                        onClick={() => handleDelete(f.id)}
                      >
                        Delete
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="text-xs px-3 py-1.5 rounded-xl border border-green-700/50 bg-green-900/20 text-green-400 hover:bg-green-900/40 transition-colors cursor-pointer"
                        onClick={saveEdit}
                      >
                        Save
                      </button>
                      <button
                        className="text-xs px-3 py-1.5 rounded-xl border border-slate-600/50 bg-slate-700/40 text-slate-300 hover:bg-slate-600/50 transition-colors cursor-pointer"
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
