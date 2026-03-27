import { useEffect, useMemo, useState } from "react";
import { getFeaturedSpots, type FeaturedSpotDto } from "../api/beachApi";
import { getFavoritesByUser, type FavoriteDto } from "../api/favoritesApi";

type Props = {
  query: string;
  userId?: number | null;
  reloadKey?: number;
  onPick: (lat: number, lon: number) => void;
  onClose?: () => void;
};

const normalize = (s: string) => s.toLowerCase().trim();

export default function SearchResultsPanel({ query, userId, reloadKey, onPick, onClose }: Props) {
  const q = normalize(query);
  const show = q.length > 0;

  const [featured, setFeatured] = useState<FeaturedSpotDto[]>([]);
  const [favs, setFavs] = useState<FavoriteDto[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    getFeaturedSpots().then(setFeatured).catch((e) => setErr(e instanceof Error ? e.message : String(e)));
  }, []);

  useEffect(() => {
    if (!userId) return;
    getFavoritesByUser(userId).then(setFavs).catch((e) => setErr(e instanceof Error ? e.message : String(e)));
  }, [userId, reloadKey]);

  const filteredFeatured = useMemo(() => {
    if (!q) return [];
    return featured.filter(
      (b) => b.name.toLowerCase().includes(q) || b.county.toLowerCase().includes(q) || b.state.toLowerCase().includes(q) || `${b.latitude},${b.longitude}`.includes(q)
    );
  }, [featured, q]);

  const filteredFavs = useMemo(() => {
    if (!q) return [];
    return favs.filter((f) => f.beachName.toLowerCase().includes(q) || `${f.latitude},${f.longitude}`.includes(q));
  }, [favs, q]);

  useEffect(() => {
    if (!show) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose?.(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [show, onClose]);

  if (!show) return null;

  return (
    <div className="absolute left-0 right-0 mt-2 bg-slate-900 border border-cyan-900/50 text-slate-100 rounded-xl shadow-2xl shadow-black/60 max-h-[60vh] overflow-auto">
      {err && (
        <div className="text-sm text-red-400 px-3 py-2 border-b border-slate-800">{err}</div>
      )}

      {filteredFeatured.length === 0 && filteredFavs.length === 0 ? (
        <div className="px-3 py-3 text-sm text-slate-500">
          No matches for <span className="font-medium text-slate-300">"{query}"</span>.
        </div>
      ) : (
        <>
          {filteredFeatured.length > 0 && (
            <section className="py-2">
              <h4 className="px-3 py-1 text-[10px] uppercase tracking-widest text-cyan-600 font-semibold">
                Featured Beaches ({filteredFeatured.length})
              </h4>
              <ul>
                {filteredFeatured.slice(0, 10).map((b) => (
                  <li
                    key={`feat-${b.id}`}
                    className="px-3 py-2 hover:bg-slate-800 cursor-pointer flex justify-between items-center transition-colors"
                    onClick={() => { onPick(b.latitude, b.longitude); onClose?.(); }}
                    title="View on map"
                  >
                    <div>
                      <div className="text-sm font-medium text-slate-100">{b.name}</div>
                      <div className="text-xs text-slate-500">{b.county}, {b.state} · {b.latitude.toFixed(3)}, {b.longitude.toFixed(3)}</div>
                    </div>
                    <span className="text-xs text-cyan-600 ml-3">View →</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {filteredFavs.length > 0 && (
            <section className="py-2 border-t border-slate-800">
              <h4 className="px-3 py-1 text-[10px] uppercase tracking-widest text-amber-600 font-semibold">
                Your Favorites ({filteredFavs.length})
              </h4>
              <ul>
                {filteredFavs.slice(0, 10).map((f) => (
                  <li
                    key={`fav-${f.id}`}
                    className="px-3 py-2 hover:bg-slate-800 cursor-pointer flex justify-between items-center transition-colors"
                    onClick={() => { onPick(f.latitude, f.longitude); onClose?.(); }}
                    title="View on map"
                  >
                    <div>
                      <div className="text-sm font-medium text-slate-100">{f.beachName}</div>
                      <div className="text-xs text-slate-500">{f.latitude.toFixed(3)}, {f.longitude.toFixed(3)} · saved {new Date(f.createdAt).toLocaleString()}</div>
                    </div>
                    <span className="text-xs text-amber-600 ml-3">View →</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
