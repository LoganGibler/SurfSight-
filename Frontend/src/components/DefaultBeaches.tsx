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

const DefaultBeaches: React.FC<Props> = ({
  setIsLoading,
  onPick,
  searchQuery = "",
}) => {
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

  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="p-1 ml-1.5 sm:px-10 lg:px-2 flex flex-col">
      <h2 className="text-[20px] font-bold mb-3 lg:text-white">
        Featured Beaches {searchQuery ? `(${visible.length})` : ""}
      </h2>

      {visible.length === 0 ? (
        <p>No matches.</p>
      ) : (
        <div className="flex flex-col">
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
              className="border-b border-gray-300 py-2 mb-3 px-2 rounded-lg cursor-pointer
                         hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/30"
              title="View this beach on the map"
            >
              <div className="flex">
                <div>
                  <h3 className="text-[15px] lg:text-white font-semibold">{beach.name}</h3>
                  <div className="flex wrap-normal text-[13px] lg:text-gray-100">
                    <p className="mr-1">{beach.county}, </p>
                    <p className="mr-2">{beach.state}</p>
                    <p>
                      Lat/Lon: {beach.latitude.toFixed(3)},{" "}
                      {beach.longitude.toFixed(3)}
                    </p>
                  </div>
                </div>
                <div className="flex grow justify-end lg:text-gray-300 items-center">
                  <CiLocationArrow1 className="text-[23px]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DefaultBeaches;
