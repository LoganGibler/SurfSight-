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
    <div className="fixed top-0 left-0 right-0 z-50 flex pl-[1rem] py-[0.5rem] bg-zinc-800 text-white">
      <div className="flex grow items-start">
        <img src={logo} alt="Logo" className="h-7 w-7 mr-2" />
        <h1 className="font-bold text-[20px] mt-[2px]">SurfSight</h1>

        {/* Search wrapper is relative so results can be absolute under it */}
        <form onSubmit={submit} className="flex grow justify-end pr-[1rem]">
          <div className="relative w-full max-w-md ml-[2rem]">
            <div className="flex border mt-[3px] bg-stone-100 border-white rounded-[5px] overflow-hidden">
              <div className="flex bg-stone-100 py-[2px] px-[5px] items-center w-full">
                <IoMdSearch className="text-zinc-800 text-[20px]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search beaches, counties, states, or 'lat,lon'"
                  className="ml-1 text-[14px] mt- text-black bg-stone-100 outline-none w-full"
                />
              </div>
            </div>
            {resultsPanel}
          </div>
        </form>
      </div>
    </div>
  );
};

export default NavigationBar;