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

  /** NEW: needed to create a favorite */
  userId?: number | null;
  picked?: LatLon;

  /** OPTIONAL: parent can refresh favorites list or show a toast */
  onFavorited?: (fav: FavoriteDto) => void;
};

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
    if (!isLoggedIn) {
      setLoginFormActive(true);
      return;
    }
    if (!userId) {
      setLoginFormActive(true);
      return;
    }
    if (!picked) {
      alert("Pick a location on the map first.");
      return;
    }

    const beachName = window.prompt("*Enter beach name here*")?.trim();
    if (!beachName) return;

    try {
      setSaving(true);
      const fav = await createFavorite({
        userId,
        beachName,
        latitude: picked.lat,
        longitude: picked.lon,
      });
      onFavorited?.(fav);
      alert(`Saved “${fav.beachName}”.`);
    } catch (e: any) {
      alert(e?.message || "Failed to save favorite.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <nav className="fixed top-10 left-0 z-40 flex flex-col h-screen bg-stone-100 text-black py-1 px-0.5 sm:py-3 sm:px-3">
      <div className="flex flex-col justify-center items-center">
        {isLoggedIn && userId ? (
          <button
            type="button"
            aria-label="Log out"
            title="Log out"
            className="my-3 rounded p-1 hover:bg-stone-200 disabled:opacity-60"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <TbLogout2 className="text-[20px] text-black" />
          </button>
        ) : (
          <button
            type="button"
            aria-label="Sign in"
            title="Sign in"
            className="my-3 rounded p-1 hover:bg-stone-200"
            onClick={() => setLoginFormActive(true)}
          >
            <CgProfile className="text-[20px] text-black" />
          </button>
        )}

        <button
          type="button"
          aria-label="Favorite current beach"
          title={isLoggedIn ? "Favorite current beach" : "Sign in to favorite"}
          className="my-3 rounded p-1 hover:bg-stone-200 disabled:opacity-60"
          onClick={handleFavoriteClick}
          disabled={saving}
        >
          <FaRegHeart className="text-[20px] text-black" />
        </button>

         <button
          type="button"
          aria-label="Download CSV report"
          className="my-3 rounded p-1 hover:bg-stone-200 disabled:opacity-60"
          onClick={() => picked && downloadOverviewCsv(picked.lat, picked.lon, 24)}
        >
          <AiOutlineCloudDownload className="text-[20px] text-black" />
        </button>
      </div>
    </nav>
  );
};

export default SideNav;
