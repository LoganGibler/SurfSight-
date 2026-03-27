import React from "react";
import { IoMdSearch } from "react-icons/io";
import logo from "../imgs/SurfSightFav.png";

type Props = {
  search: string;
  onSearchChange: (val: string) => void;
  onSearchSubmit?: (val: string) => void;
  resultsPanel?: React.ReactNode;
};

const NavigationBar: React.FC<Props> = ({
  search,
  onSearchChange,
  onSearchSubmit,
  resultsPanel,
}) => {
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit?.(search.trim());
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex pl-4 py-2.5 bg-gradient-to-r from-slate-900 via-cyan-950 to-slate-900 text-white border-b border-cyan-900/50 shadow-lg shadow-black/40">
      <div className="flex grow items-center">
        <img
          src={logo}
          alt="Logo"
          className="h-7 w-7 mr-2 drop-shadow-[0_0_6px_rgba(34,211,238,0.6)]"
        />
        <h1 className="font-bold text-[20px] text-cyan-100 tracking-wide">
          SurfSight
        </h1>

        <form onSubmit={submit} className="flex grow justify-end pr-4">
          <div className="relative w-full max-w-md ml-6">
            <div className="flex items-center bg-slate-800/80 border border-cyan-800/60 rounded-full overflow-hidden px-3 py-1.5 focus-within:border-cyan-500 focus-within:ring-1 focus-within:ring-cyan-500/40 transition-all">
              <IoMdSearch className="text-cyan-400 text-[18px] shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search beaches, counties, states, or 'lat,lon'"
                className="ml-2 text-[13px] text-slate-100 bg-transparent outline-none w-full placeholder:text-slate-500"
              />
            </div>
            {resultsPanel}
          </div>
        </form>
      </div>
    </div>
  );
};

export default NavigationBar;
