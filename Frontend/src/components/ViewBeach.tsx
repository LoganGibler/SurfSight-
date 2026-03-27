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

const qualityBadgeClass = (label: string): string => {
  switch (label?.toLowerCase()) {
    case "excellent": return "bg-violet-500/20 text-violet-300 border-violet-500/40";
    case "great":     return "bg-cyan-500/20 text-cyan-300 border-cyan-500/40";
    case "good":      return "bg-green-500/20 text-green-300 border-green-500/40";
    case "fair":      return "bg-amber-500/20 text-amber-300 border-amber-500/40";
    case "flat":      return "bg-slate-500/20 text-slate-400 border-slate-500/40";
    default:          return "bg-slate-600/20 text-slate-400 border-slate-500/30";
  }
};

const QualityBadge: React.FC<{ label: string; score?: number }> = ({ label, score }) => (
  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${qualityBadgeClass(label)}`}>
    {label}{score !== undefined ? ` · ${score}` : ""}
  </span>
);

const HourlyForecast: React.FC<{ hourly?: HourlyArrays }> = ({ hourly }) => {
  const rows = normalizeForecastData(hourly);
  if (!rows.length) return null;

  return (
    <>
      {/* Mobile: stacked cards */}
      <ul className="sm:hidden space-y-2 mt-2">
        {rows.map((r, i) => (
          <li key={r.time ?? i} className="border border-cyan-900/40 rounded-xl p-3 shadow-sm bg-slate-800/60">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-200 text-sm">{formatTime(r.time)}</span>
              <QualityBadge label={r.qualityLabel} score={r.qualityScore} />
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 text-sm">
              <div>
                <div className="text-slate-500 text-xs">Swell</div>
                <div className="font-medium text-slate-200">{Number(r.swellHeightFt).toFixed(2)} ft</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">Period</div>
                <div className="font-medium text-slate-200">{Number(r.swellPeriodSec).toFixed(1)} s</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">Wind wave</div>
                <div className="font-medium text-slate-200">{Number(r.windWaveHeightFt).toFixed(2)} ft</div>
              </div>
            </div>
            <div className="mt-2 text-xs text-slate-500">
              Board: <span className="font-medium text-slate-300">{r.boardRecommendation}</span>
            </div>
          </li>
        ))}
      </ul>

      {/* Desktop: table */}
      <div className="hidden sm:block overflow-x-auto mt-2 rounded-xl border border-cyan-900/40">
        <table className="min-w-full table-fixed border-collapse text-sm">
          <thead>
            <tr className="bg-slate-800/80">
              <th className="border-b border-cyan-900/40 px-3 py-2 text-left text-xs uppercase tracking-wide text-slate-400 w-32">Time</th>
              <th className="border-b border-cyan-900/40 px-3 py-2 text-right text-xs uppercase tracking-wide text-slate-400 w-24">Swell (ft)</th>
              <th className="border-b border-cyan-900/40 px-3 py-2 text-right text-xs uppercase tracking-wide text-slate-400 w-24">Period (s)</th>
              <th className="border-b border-cyan-900/40 px-3 py-2 text-right text-xs uppercase tracking-wide text-slate-400 w-28 hidden lg:table-cell">W/Wave (ft)</th>
              <th className="border-b border-cyan-900/40 px-3 py-2 text-left text-xs uppercase tracking-wide text-slate-400 w-28">Quality</th>
              <th className="border-b border-cyan-900/40 px-3 py-2 text-right text-xs uppercase tracking-wide text-slate-400 w-16 hidden md:table-cell">Score</th>
              <th className="border-b border-cyan-900/40 px-3 py-2 text-left text-xs uppercase tracking-wide text-slate-400 w-36 hidden lg:table-cell">Board</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={r.time ?? idx} className="border-b border-slate-800 hover:bg-slate-800/40 transition-colors">
                <td className="px-3 py-2 text-slate-300 whitespace-nowrap">{formatTime(r.time)}</td>
                <td className="px-3 py-2 text-right text-slate-300">{Number(r.swellHeightFt).toFixed(2)}</td>
                <td className="px-3 py-2 text-right text-slate-300">{Number(r.swellPeriodSec).toFixed(1)}</td>
                <td className="px-3 py-2 text-right text-slate-300 hidden lg:table-cell">{Number(r.windWaveHeightFt).toFixed(2)}</td>
                <td className="px-3 py-2"><QualityBadge label={r.qualityLabel} /></td>
                <td className="px-3 py-2 text-right text-slate-300 hidden md:table-cell">{r.qualityScore}</td>
                <td className="px-3 py-2 text-slate-300 hidden lg:table-cell">{r.boardRecommendation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

const StatCard: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="bg-slate-800/60 rounded-xl px-3 py-2.5 border border-cyan-900/30">
    <div className="text-xs text-slate-500 uppercase tracking-wide">{label}</div>
    <div className="font-semibold text-slate-100 mt-0.5">{value}</div>
  </div>
);

const ViewBeach: React.FC<ViewBeachProps> = ({ beachData }) => {
  if (!beachData) {
    return (
      <div className="flex items-center justify-center text-slate-500 py-8 text-sm">
        Select a location on the map to view beach forecast.
      </div>
    );
  }

  const waterTemp =
    typeof beachData.hourly.seaSurfaceTempF?.[10] === "number" &&
    beachData.hourly.seaSurfaceTempF[10] !== null
      ? beachData.hourly.seaSurfaceTempF[10].toFixed(1) + "°F"
      : "N/A";

  return (
    <div className="flex flex-col ml-2 mt-2 gap-3 mb-8 lg:mb-2 sm:px-10 lg:px-2">
      {/* Summary card */}
      <div className="rounded-2xl border border-cyan-900/50 shadow-lg shadow-black/30 p-4 bg-slate-900/80 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <h1 className="text-[17px] font-bold text-slate-100">
            Forecast{" "}
            <span className="text-sm font-medium text-cyan-400">
              {beachData.location.latitude.toFixed(4)}, {beachData.location.longitude.toFixed(4)}
            </span>
          </h1>
          <div className="flex gap-2 flex-wrap">
            <QualityBadge label={beachData.daily[0].label} score={beachData.daily[0].bestScore} />
            <span className="text-xs px-2 py-0.5 rounded-full border border-cyan-800/50 bg-cyan-900/20 text-cyan-300">
              Water: {waterTemp}
            </span>
          </div>
        </div>

        <div className="text-xs text-slate-500 mb-3">{beachData.daily[0].date}</div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <StatCard label="Best hour" value={formatTime(beachData.bestHour.timeIso)} />
          <StatCard label="Board" value={beachData.bestHour.boardRecommendation} />
          <StatCard
            label="Swell range"
            value={`${Number(beachData.daily[0].minHeightFt).toFixed(2)}–${Number(beachData.daily[0].maxHeightFt).toFixed(2)} ft`}
          />
          <StatCard label="Avg period" value={`${Number(beachData.daily[0].avgPeriodSec).toFixed(2)} s`} />
        </div>
      </div>

      {/* Hourly */}
      <div>
        <h2 className="font-semibold text-slate-200 text-[16px] mb-1">Hourly forecast</h2>
        <HourlyForecast hourly={beachData.hourly} />
      </div>
    </div>
  );
};

export default ViewBeach;
