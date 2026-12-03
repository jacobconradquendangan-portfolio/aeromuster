"use client";

import { useEffect, useRef, useState } from "react";
import type { LayerGroup, Map as LeafletMap, Marker } from "leaflet";
import { exploreSpots } from "@/lib/data";
import { MapPinIcon } from "@/components/icons";

const CENTER: [number, number] = [15.1873, 120.54945];
const START_ZOOM = 17;

const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors';

function LocateIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeLinecap="round" />
    </svg>
  );
}

export default function ExploreMap({
  selectedId,
  onSelect,
}: {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markersRef = useRef<Record<string, Marker>>({});
  const userRef = useRef<LayerGroup | null>(null);
  const selectRef = useRef(onSelect);

  const [ready, setReady] = useState(false);
  const [zoom, setZoom] = useState(START_ZOOM);
  const [locating, setLocating] = useState(false);
  const [locationNote, setLocationNote] = useState<string | null>(null);

  selectRef.current = onSelect;

  // Leaflet reads the DOM on import, so it is loaded only after mount.
  useEffect(() => {
    let cancelled = false;
    let map: LeafletMap | undefined;

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;

      map = L.map(containerRef.current, {
        center: CENTER,
        zoom: START_ZOOM,
        minZoom: 12,
        maxZoom: 19,
        zoomControl: false,
        attributionControl: true,
        zoomSnap: 0.5,
      });
      mapRef.current = map;

      L.tileLayer(TILE_URL, { maxZoom: 19, attribution: ATTRIBUTION }).addTo(map);

      const pins = L.layerGroup().addTo(map);
      exploreSpots.forEach((spot) => {
        const marker = L.marker([spot.lat, spot.lng], {
          icon: L.divIcon({
            className: "sp-pin-wrap",
            html: `<span class="sp-pin sp-pin--${spot.labelSide ?? "right"} font-display"><span class="sp-pin__dot"></span><span class="sp-pin__label">${spot.label}</span></span>`,
            iconSize: [0, 0],
          }),
          title: spot.label,
          alt: spot.label,
          keyboard: true,
          bubblingMouseEvents: false,
        });
        marker.on("click", () => selectRef.current(spot.id));
        marker.addTo(pins);
        markersRef.current[spot.id] = marker;
      });

      userRef.current = L.layerGroup().addTo(map);
      map.on("zoomend", () => setZoom(map ? map.getZoom() : START_ZOOM));
      map.on("click", () => selectRef.current(null));

      setReady(true);
    })();

    return () => {
      cancelled = true;
      markersRef.current = {};
      userRef.current = null;
      mapRef.current = null;
      map?.remove();
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    Object.entries(markersRef.current).forEach(([id, marker]) => {
      marker.getElement()?.querySelector(".sp-pin")?.classList.toggle("is-active", id === selectedId);
    });
    const spot = exploreSpots.find((item) => item.id === selectedId);
    if (spot) mapRef.current?.panTo([spot.lat, spot.lng], { animate: true, duration: 0.4 });
  }, [selectedId, ready]);

  const zoomBy = (delta: number) => {
    const map = mapRef.current;
    if (!map) return;
    map.setZoom(Math.min(19, Math.max(12, map.getZoom() + delta)));
  };

  const locate = () => {
    const map = mapRef.current;
    const userLayer = userRef.current;
    if (!map || !userLayer || !navigator.geolocation) {
      setLocationNote("This device cannot share a position.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const L = (await import("leaflet")).default;
        const { latitude, longitude, accuracy } = position.coords;
        userLayer.clearLayers();
        L.circleMarker([latitude, longitude], {
          radius: 8,
          color: "#ffffff",
          weight: 3,
          fillColor: "#2f7d4f",
          fillOpacity: 1,
        })
          .bindTooltip("You are here", { permanent: false })
          .addTo(userLayer);
        L.circle([latitude, longitude], {
          radius: accuracy,
          color: "#2f7d4f",
          weight: 1,
          opacity: 0.5,
          fillColor: "#2f7d4f",
          fillOpacity: 0.12,
        }).addTo(userLayer);
        map.flyTo([latitude, longitude], 16, { duration: 0.8 });
        setLocationNote(`Your position · within about ${Math.round(accuracy)} m`);
        setLocating(false);
      },
      (error) => {
        setLocating(false);
        setLocationNote(
          error.code === error.PERMISSION_DENIED
            ? "Location permission was blocked. Allow it in your browser to see your position."
            : "Could not get a position right now. Try again near a window or outside.",
        );
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 },
    );
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--sp-line)] bg-[var(--sp-chip)] shadow-[0_18px_40px_-22px_rgba(0,0,0,.95)]">
      {/* isolate keeps Leaflet's internal z-indexes (panes 400-800) from painting over
          page overlays such as the settings sheet. */}
      <div className="relative isolate">
        <div ref={containerRef} className="h-[430px] w-full bg-[var(--sp-tint)]" />

        <div className="pointer-events-none absolute left-3 top-3 z-[700] rounded-full border border-[var(--sp-line-strong)] bg-[var(--sp-scrim)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--sp-on-brand)] backdrop-blur">
          CRK · Clark Airport
        </div>

        <div className="absolute right-3 top-3 z-[700] flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => zoomBy(0.5)}
            aria-label="Zoom in"
            className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--sp-line)] bg-[var(--sp-surface)]/95 text-lg leading-none text-[var(--sp-ink)] shadow-md active:scale-95"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => zoomBy(-0.5)}
            aria-label="Zoom out"
            className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--sp-line)] bg-[var(--sp-surface)]/95 text-lg leading-none text-[var(--sp-ink)] shadow-md active:scale-95"
          >
            −
          </button>
          <button
            type="button"
            onClick={locate}
            aria-label="Show my location"
            aria-busy={locating}
            className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--sp-brand-line)]/40 bg-[var(--sp-surface)]/95 text-[var(--sp-brand-ink)] shadow-md active:scale-95"
          >
            <LocateIcon className={`h-4 w-4 ${locating ? "animate-pulse" : ""}`} />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-[var(--sp-line)] bg-[var(--sp-surface)]/90 px-3 py-2">
        <button
          type="button"
          onClick={() => mapRef.current?.flyTo(CENTER, START_ZOOM, { duration: 0.6 })}
          className="flex items-center gap-1.5 rounded-full border border-[var(--sp-line)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--sp-body)] active:scale-95"
        >
          <MapPinIcon className="h-3.5 w-3.5 text-[var(--sp-brand-ink)]" />
          Recenter
        </button>
        <p className="min-w-0 flex-1 truncate text-right text-[9.5px] uppercase tracking-[0.1em] text-[var(--sp-muted)]">
          Zoom {zoom} · drag to pan
        </p>
      </div>

      {locationNote && (
        <p className="border-t border-[var(--sp-line)] bg-[var(--sp-brand-fill)]/10 px-3 py-2 text-[11px] leading-snug text-[var(--sp-body)]">
          {locationNote}
        </p>
      )}
    </div>
  );
}
