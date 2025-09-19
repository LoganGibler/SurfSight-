import { useEffect, useState } from "react";
import {
  NavigationBar,
  SideNav,
  FooterComp,
  Map,
  ViewBeach,
  Login,
  SearchResultsPanel,
} from "./components";
import Favorites from "./components/Favorites";
import DefaultBeaches from "./components/DefaultBeaches";
import { fetchOverview } from "./api/beachApi";
import { refresh, logout } from "./api/UserApi";
import type { LoginRes } from "./api/UserApi";

type LatLon = { lat: number; lon: number } | null;
const DEFAULT_CORDS: LatLon = { lat: 29.4587, lon: -80.9473 };

function App() {
  const [, setIsLoading] = useState(true);
  const [beachData, setBeachData] = useState<any>(null);
  const [picked, setPicked] = useState<LatLon>(DEFAULT_CORDS);
  const [loginFormActive, setLoginFormActive] = useState(false);
  const [favoritesReloadKey, setFavoritesReloadKey] = useState(0);
  const [search, setSearch] = useState("");

  const [accessToken, setAccessToken] = useState<string | null>(null);
  const isLoggedIn = !!accessToken;
  const [profile, setProfile] = useState<{
    userId: number;
    email: string;
    displayName: string;
  } | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await refresh();
        setAccessToken(r.accessToken);
      } catch {}
    })();
  }, []);

  useEffect(() => {
    if (!accessToken) return;
    const id = setInterval(async () => {
      try {
        const r = await refresh();
        setAccessToken(r.accessToken);
      } catch {
        setAccessToken(null);
        setProfile(null);
      }
    }, 25 * 60 * 1000);
    return () => clearInterval(id);
  }, [accessToken]);

  useEffect(() => {
    if (picked) {
      fetchOverview(picked.lat, picked.lon, 24, accessToken || undefined)
        .then(setBeachData)
        .catch((e) => console.error("Error fetching overview:", e))
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, [picked?.lat, picked?.lon, accessToken]);

  const handleMapSelect = async (lat: number, lon: number) => {
    setPicked({ lat, lon });
    setIsLoading(true);
    const data = await fetchOverview(lat, lon, 24, accessToken || undefined);
    setBeachData(data);
    setIsLoading(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFavorited = () => {
    setFavoritesReloadKey((k) => k + 1);
  };

  const focusMapOnFavorite = (lat: number, lon: number) => {
    handleMapSelect(lat, lon);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSearchSubmit = (value: string) => {
    const m = value.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
    if (m) {
      const lat = parseFloat(m[1]);
      const lon = parseFloat(m[2]);
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        handleMapSelect(lat, lon);
      }
    }
  };

  return (
    <div>
      {loginFormActive && (
        <Login
          setLoginFormActive={setLoginFormActive}
          onAuth={(res: LoginRes) => {
            setAccessToken(res.accessToken);
            setProfile({
              userId: res.userId,
              email: res.email,
              displayName: res.displayName,
            });
          }}
        />
      )}

      <NavigationBar
        search={search}
        onSearchChange={setSearch}
        onSearchSubmit={handleSearchSubmit}
        resultsPanel={
          <SearchResultsPanel
            query={search}
            userId={profile?.userId}
            reloadKey={favoritesReloadKey}
            onPick={(lat, lon) => handleMapSelect(lat, lon)}
            onClose={() => setSearch("")}
          />
        }
      />
      <div className="flex">
        <SideNav
          setLoginFormActive={setLoginFormActive}
          isLoggedIn={isLoggedIn}
          onLogout={async () => {
            await logout();
            setAccessToken(null);
            setProfile(null);
          }}
          userId={profile?.userId}
          picked={picked}
          onFavorited={handleFavorited}
        />
        <Map onSelect={handleMapSelect} selected={picked} />
      </div>

      <div className="flex flex-col ml-[2rem] pt-2 bg-zinc-800 text-white px-3 shadow-lg lg:hidden">
        <div>
          <div className="hidden lg:flex">
            <DefaultBeaches
              setIsLoading={setIsLoading}
              onPick={handleMapSelect}
              searchQuery={search}
            />
          </div>
          <ViewBeach beachData={beachData} />
        </div>

        {isLoggedIn && profile && (
          <Favorites
            key={`${profile.userId}:${favoritesReloadKey}`}
            userId={profile.userId}
            picked={picked}
            onSelectFavorite={focusMapOnFavorite}
            className="mb-3"
            reloadKey={favoritesReloadKey}
            searchQuery={search}
          />
        )}

        <div className="lg:hidden">
          <DefaultBeaches
            setIsLoading={setIsLoading}
            onPick={handleMapSelect}
            searchQuery={search}
          />
        </div>

        <FooterComp />
      </div>
      <div className="hidden bg-zinc-800 lg:flex lg:flex-col pt-4 justify-center justify-items-center">
        <div className="flex justify-center ml-10">
          <div className="flex flex-col">
            <ViewBeach beachData={beachData} />
            {isLoggedIn && profile && (
              <Favorites
                key={`${profile.userId}:${favoritesReloadKey}`}
                userId={profile.userId}
                picked={picked}
                onSelectFavorite={focusMapOnFavorite}
                className="mb-3"
                reloadKey={favoritesReloadKey}
                searchQuery={search}
              />
            )}
          </div>

          <div>
            <DefaultBeaches
              setIsLoading={setIsLoading}
              onPick={handleMapSelect}
              searchQuery={search}
            />
          </div>
        </div>
        <div></div>
      </div>
    </div>
  );
}

export default App;
