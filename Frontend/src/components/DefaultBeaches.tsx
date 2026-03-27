import { useEffect, useMemo, useState } from "react";
import { getFeaturedSpots, type FeaturedSpotDto } from "../api/beachApi";
import { CiLocationArrow1 } from "react-icons/ci";

type Props = {
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  onPick: (lat: number, lon: number) => void;
  searchQuery?: string;
};

const matches = (b: FeaturedSpotDto, q: string) => {
  if (!q) return true;
  const s = q.toLowerCase().trim();
  return (
    b.name.toLowerCase().includes(s) ||
    b.county.toLowerCase().includes(s) ||
    b.state.toLowerCase().includes(s) ||
    `${b.latitude},${b.longitude}`.includes(s)
  );
};

const DefaultBeaches: React.FC<Props> = ({ setIsLoading, onPick, searchQuery = "" }) => {
  const [beaches, setBeaches] = useState<FeaturedSpotDto[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    getFeaturedSpots()
      .then(setBeaches)
      .catch((e) => setError(e instanceof Error ? e.message : String(e)))
      .finally(() => setIsLoading(false));
  }, []);

  const visible = useMemo(
    () => beaches.filter((b) => matches(b, searchQuery)),
    [beaches, searchQuery]
  );

  if (error) return <div className="text-red-400 text-sm px-2">{error}</div>;

  return (
    <div className="p-1 ml-1.5 sm:px-10 lg:px-2 flex flex-col">
      <h2 className="text-[18px] font-bold mb-3 text-slate-100">
        Featured Beaches{searchQuery ? <span className="text-sm font-normal text-slate-400 ml-2">({visible.length})</span> : null}
      </h2>

      {visible.length === 0 ? (
        <p className="text-sm text-slate-500">No matches.</p>
      ) : (
        <div className="flex flex-col gap-1">
          {visible.map((beach) => (
            <div
              key={beach.id}
              role="button"
              tabIndex={0}
              onClick={() => onPick(beach.latitude, beach.longitude)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onPick(beach.latitude, beach.longitude);
                }
              }}
              className="border border-cyan-900/40 bg-slate-800/40 rounded-xl px-3 py-2.5 cursor-pointer
                         hover:bg-cyan-900/30 hover:border-cyan-700/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 transition-all"
              title="View this beach on the map"
            >
              <div className="flex items-center">
                <div className="flex-1 min-w-0">
                  <h3 className="text-[14px] font-semibold text-slate-100 truncate">{beach.name}</h3>
                  <div className="text-[12px] text-slate-500 mt-0.5">
                    {beach.county}, {beach.state} · {beach.latitude.toFixed(3)}, {beach.longitude.toFixed(3)}
                  </div>
                </div>
                <CiLocationArrow1 className="text-[18px] text-cyan-500 ml-2 shrink-0" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DefaultBeaches;
