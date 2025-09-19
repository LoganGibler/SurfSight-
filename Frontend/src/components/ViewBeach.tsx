import React from "react";

type HourlyArrays = {
  time: string[];
  swellHeightFt: number[];
  swellPeriodSec: number[];
  windWaveHeightFt: number[];
  qualityScore: number[];
  qualityLabel: string[];
  boardRecommendation: string[];
  seaSurfaceTempF?: (number | null)[];
};

type DailyEntry = {
  date: string;
  bestScore: number;
  label: string;
  maxHeightFt: number;
  minHeightFt: number;
  avgPeriodSec: number;
};

type Location = {
  latitude: number;
  longitude: number;
};

type BestHour = {
  timeIso: string;
  boardRecommendation: string;
  seaSurfaceTempF?: number;
};

type BeachData = {
  location: Location;
  current?: unknown;
  bestHour: BestHour;
  daily: DailyEntry[];
  hourly: HourlyArrays;
};

type ViewBeachProps = {
  beachData?: BeachData | null;
};

type HourlyRow = {
  time: string;
  swellHeightFt: number;
  swellPeriodSec: number;
  windWaveHeightFt: number;
  qualityScore: number;
  qualityLabel: string;
  boardRecommendation: string;
  seaSurfaceTempF: number;
};

const normalizeForecastData = (data: HourlyArrays | undefined): HourlyRow[] => {
  if (!data || !Array.isArray(data.time)) return [];
  return data.time.map((t, i) => ({
    time: t,
    swellHeightFt: data.swellHeightFt[i],
    swellPeriodSec: data.swellPeriodSec[i],
    windWaveHeightFt: data.windWaveHeightFt[i],
    qualityScore: data.qualityScore[i],
    qualityLabel: data.qualityLabel[i],
    boardRecommendation: data.boardRecommendation[i],
    seaSurfaceTempF:
      data.seaSurfaceTempF && typeof data.seaSurfaceTempF[i] === "number"
        ? data.seaSurfaceTempF[i]!
        : NaN,
  }));
};

const formatTime = (iso: string): string => {
  return new Date(iso).toLocaleString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "America/New_York",
    timeZoneName: "short",
  });
};

const HourlyForecast: React.FC<{ hourly?: HourlyArrays }> = ({ hourly }) => {
  const rows = normalizeForecastData(hourly);

  if (!rows.length) return null;

  return (
    <>
      {/* Mobile: stacked cards */}
      <ul className="sm:hidden space-y-2 mt-2 text-black">
        {rows.map((r, i) => (
          <li
            key={r.time ?? i}
            className="border rounded-xl p-3 shadow-sm bg-stone-100"
          >
            <div className="flex items-center justify-between">
              <span className="font-medium">{formatTime(r.time)}</span>
              <span className="text-xs px-2 py-0.5 rounded-full border">
                {r.qualityLabel} · {r.qualityScore}
              </span>
            </div>

            <div className="mt-2 grid grid-cols-3 gap-2 text-sm">
              <div>
                <div className="text-gray-500">Swell</div>
                <div className="font-medium">
                  {Number(r.swellHeightFt).toFixed(2)} ft
                </div>
              </div>
              <div>
                <div className="text-gray-500">Period</div>
                <div className="font-medium">
                  {Number(r.swellPeriodSec).toFixed(1)} s
                </div>
              </div>
              <div>
                <div className="text-gray-500">Wind wave</div>
                <div className="font-medium">
                  {Number(r.windWaveHeightFt).toFixed(2)} ft
                </div>
              </div>
            </div>

            <div className="mt-2 text-xs text-gray-600">
              Board:{" "}
              <span className="font-medium">{r.boardRecommendation}</span>
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden sm:block overflow-x-auto mt-2">
        <table className="min-w-full table-fixed border-collapse text-black border border-gray-300 text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 px-2 py-1 text-left w-32">
                Time
              </th>
              <th className="border border-gray-300 px-2 py-1 text-right w-24">
                Swell (ft)
              </th>
              <th className="border border-gray-300 px-2 py-1 text-right w-24">
                Period (s)
              </th>
              <th className="border border-gray-300 px-2 py-1 text-right w-28 hidden lg:table-cell">
                W/Wave Chop (ft)
              </th>
              <th className="border border-gray-300 px-2 py-1 text-left w-24">
                Quality
              </th>
              <th className="border border-gray-300 px-2 py-1 text-right w-20 hidden md:table-cell">
                Score
              </th>
              <th className="border border-gray-300 px-2 py-1 text-left w-36 hidden lg:table-cell">
                Board
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={r.time ?? idx} className="text-white">
                <td className="border border-gray-300 px-2 py-1 whitespace-nowrap">
                  {formatTime(r.time)}
                </td>
                <td className="border border-gray-300 px-2 py-1 text-right">
                  {Number(r.swellHeightFt).toFixed(2)}
                </td>
                <td className="border border-gray-300 px-2 py-1 text-right">
                  {Number(r.swellPeriodSec).toFixed(1)}
                </td>
                <td className="border border-gray-300 px-2 py-1 text-right hidden lg:table-cell">
                  {Number(r.windWaveHeightFt).toFixed(2)}
                </td>
                <td className="border border-gray-300 px-2 py-1">
                  {r.qualityLabel}
                </td>
                <td className="border border-gray-300 px-2 py-1 text-right hidden md:table-cell">
                  {r.qualityScore}
                </td>
                <td className="border border-gray-300 px-2 py-1 hidden lg:table-cell">
                  {r.boardRecommendation}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

const ViewBeach: React.FC<ViewBeachProps> = ({ beachData }) => {
  // console.log("ViewBeach received beachData:", beachData);
  if (!beachData) {
    return (
      <div className="text-gray-400">
        Select a location on the map to view beach forecast.
      </div>
    );
  }

  return (
    <div className="flex flex-col ml-2 mt-2 gap-1 mb-8 lg:mb-2 sm:px-10 lg:px-2">
      {beachData && (
        <div className="rounded-2xl text-black border shadow-sm p-4 bg-stone-100">
          <div className="flex mb-3">
            <h1 className="text-[18px] font-bold flex items-center">
              Forecast for
              <span className="text-[16px] font-semibold ml-2">
                {beachData.location.latitude.toFixed(4)},
                {beachData.location.longitude.toFixed(4)}
              </span>
            </h1>
          </div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-semibold text-[16px]">Daily summary</h2>
              <div className="text-sm text-gray-600 mt-0.5">
                {beachData.daily[0].date}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs px-2 py-0.5 rounded-full border">
                Quality: {beachData.daily[0].label}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full border">
                Score: {beachData.daily[0].bestScore}
              </span>

              <span className="text-xs px-2 py-0.5 rounded-full border">
                Water:{" "}
                {typeof beachData.hourly.seaSurfaceTempF?.[10] === "number" &&
                beachData.hourly.seaSurfaceTempF[10] !== null
                  ? beachData.hourly.seaSurfaceTempF[10].toFixed(2) + "°F"
                  : "N/A"}
              </span>
            </div>
          </div>

          <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <div>
              <div className="text-gray-500">Best hour</div>
              <div className="font-medium">
                {formatTime(beachData.bestHour.timeIso)}
              </div>
            </div>

            <div>
              <div className="text-gray-500">Board</div>
              <div className="font-medium flex overflow-ellipsis overflow-hidden">
                {beachData.bestHour.boardRecommendation}
              </div>
            </div>

            <div>
              <div className="text-gray-500">Swell range</div>
              <div className="font-medium">
                {Number(beachData.daily[0].minHeightFt).toFixed(2)}–
                {Number(beachData.daily[0].maxHeightFt).toFixed(2)} ft
              </div>
            </div>

            <div>
              <div className="text-gray-500">Avg period</div>
              <div className="font-medium">
                {Number(beachData.daily[0].avgPeriodSec).toFixed(2)} s
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hourly */}
      <div>
        <h2 className="font-semibold lg:text-white lg:text-[18px] text-[16px] mt-2">
          Hourly forecast
        </h2>
        <HourlyForecast hourly={beachData.hourly} />
      </div>
    </div>
  );
};

export default ViewBeach;
