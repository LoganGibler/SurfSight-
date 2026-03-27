import React, { useState } from "react";
import { CgProfile } from "react-icons/cg";
import { FaRegHeart } from "react-icons/fa";
import { TbLogout2 } from "react-icons/tb";
import { AiOutlineCloudDownload } from "react-icons/ai";
import { createFavorite, type FavoriteDto } from "../api/favoritesApi";
import { downloadOverviewCsv } from "../api/reportApi";

type LatLon = { lat: number; lon: number } | null;

type SideNavProps = {
  setLoginFormActive: React.Dispatch<React.SetStateAction<boolean>>;
  isLoggedIn?: boolean;
  onLogout?: () => Promise<void> | void;
  userId?: number | null;
  picked?: LatLon;
  onFavorited?: (fav: FavoriteDto) => void;
};

const NavBtn: React.FC<{
  label: string;
  title: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}> = ({ label, title, onClick, disabled, children }) => (
  <button
    type="button"
    aria-label={label}
    title={title}
    onClick={onClick}
    disabled={disabled}
    className="group flex flex-col items-center gap-0.5 my-2 rounded-xl p-2 text-cyan-300 hover:text-white hover:bg-cyan-800/40 disabled:opacity-40 transition-colors"
  >
    <span className="text-[20px]">{children}</span>
    <span className="text-[9px] uppercase tracking-widest text-cyan-500 group-hover:text-cyan-300 leading-none">{label}</span>
  </button>
);

const SideNav: React.FC<SideNavProps> = ({
  setLoginFormActive,
  isLoggedIn,
  onLogout,
  userId,
  picked,
  onFavorited,
}) => {
  const [loggingOut, setLoggingOut] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await onLogout?.();
    } finally {
      setLoggingOut(false);
    }
  };

  const handleFavoriteClick = async () => {
    if (!isLoggedIn) { setLoginFormActive(true); return; }
    if (!userId) { setLoginFormActive(true); return; }
    if (!picked) { alert("Pick a location on the map first."); return; }

    const beachName = window.prompt("*Enter beach name here*")?.trim();
    if (!beachName) return;

    try {
      setSaving(true);
      const fav = await createFavorite({ userId, beachName, latitude: picked.lat, longitude: picked.lon });
      onFavorited?.(fav);
      alert(`Saved "${fav.beachName}".`);
    } catch (e: any) {
      alert(e?.message || "Failed to save favorite.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <nav className="fixed top-10 left-0 z-40 flex flex-col h-screen bg-gradient-to-b from-slate-900 to-cyan-950 border-r border-cyan-900/40 py-3 px-1 shadow-xl">
      <div className="flex flex-col items-center">
        {isLoggedIn && userId ? (
          <NavBtn label="Logout" title="Log out" onClick={handleLogout} disabled={loggingOut}>
            <TbLogout2 />
          </NavBtn>
        ) : (
          <NavBtn label="Sign in" title="Sign in" onClick={() => setLoginFormActive(true)}>
            <CgProfile />
          </NavBtn>
        )}

        <NavBtn label="Save" title={isLoggedIn ? "Favorite current beach" : "Sign in to favorite"} onClick={handleFavoriteClick} disabled={saving}>
          <FaRegHeart />
        </NavBtn>

        <NavBtn label="Export" title="Download CSV report" onClick={() => picked && downloadOverviewCsv(picked.lat, picked.lon, 24)}>
          <AiOutlineCloudDownload />
        </NavBtn>
      </div>
    </nav>
  );
};

export default SideNav;
