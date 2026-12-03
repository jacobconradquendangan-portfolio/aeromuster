"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import Header from "@/components/header";
import Sheet from "@/components/sheet";
import NavSpotSheet from "@/components/nav-spot-sheet";
import {
  AlertTriangle,
  ChevronRight,
  MapPinIcon,
  RouteIcon,
  SearchIcon,
  ShieldCheckIcon,
} from "@/components/icons";
import { navGroups, navSpots, type NavGroup, type NavSpot } from "@/lib/data";

/** "Level 1" → "L1", "Level 1 & 3" → "L1–3". */
function levelChip(level: string) {
  return level.replace(/^Level\s+/, "L").replace(/\s*&\s*/g, "–");
}

function SpotParamWatcher({ onSpot }: { onSpot: (id: string) => void }) {
  const params = useSearchParams();
  const spot = params.get("spot");

  useEffect(() => {
    if (spot) onSpot(spot);
  }, [spot, onSpot]);

  return null;
}

export default function NavigatePage() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<NavGroup | "All">("All");
  const [selected, setSelected] = useState<NavSpot | null>(null);

  const openSpot = useCallback((id: string) => {
    const spot = navSpots.find((item) => item.id === id);
    if (spot) setSelected(spot);
  }, []);

  const term = query.trim().toLowerCase();
  const spots = navSpots.filter((spot) => {
    const inGroup = group === "All" || spot.group === group;
    const matches =
      !term ||
      spot.name.toLowerCase().includes(term) ||
      spot.landmark.toLowerCase().includes(term) ||
      spot.level.toLowerCase().includes(term) ||
      spot.group.toLowerCase().includes(term);
    return inGroup && matches;
  });

  return (
    <main className="page-rise">
      <Suspense fallback={null}>
        <SpotParamWatcher onSpot={openSpot} />
      </Suspense>

      <Header title="Navigate" subtitle="Terminal 1 wayfinding" right="settings" />

      <div className="space-y-3 px-4 pt-4">
        <div className="rounded-2xl border border-[var(--sp-success-line)]/30 bg-[var(--sp-success-fill)]/10 p-3.5">
          <p className="flex items-center gap-2 font-display text-sm uppercase tracking-[0.1em] text-[var(--sp-success-ink)]">
            <RouteIcon className="h-4 w-4" /> Routine navigation
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--sp-success-ink)]">
            These are walking directions to gates and facilities — <span className="font-semibold">not</span>{" "}
            an evacuation route. In an emergency use the red exits on the Emergency Map.
          </p>
          <Link
            href="/map"
            className="mt-2.5 inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--sp-brand-fill)] px-3 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--sp-on-brand)]"
          >
            <MapPinIcon className="h-4 w-4" /> Emergency map
          </Link>
        </div>

        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sp-muted)]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search gate, washroom, clinic…"
            aria-label="Search gates and facilities"
            className="h-11 w-full rounded-xl border border-[var(--sp-line)] bg-[var(--sp-bg)] pl-9 pr-3 text-[13px] text-[var(--sp-ink)] placeholder:text-[var(--sp-subtle)] focus:border-[var(--sp-brand-line)]/60 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {navGroups.map((item) => {
            const active = item === group;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setGroup(item)}
                aria-pressed={active}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-[10.5px] uppercase tracking-[0.06em] ${
                  active
                    ? "border-[var(--sp-brand-line)]/60 bg-[var(--sp-brand-fill)]/15 text-[var(--sp-body)]"
                    : "border-[var(--sp-line)] bg-[var(--sp-tint)] text-[var(--sp-muted)]"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          {spots.map((spot) => (
            <button
              key={spot.id}
              type="button"
              onClick={() => setSelected(spot)}
              className="card flex w-full items-center gap-3 rounded-2xl p-3.5 text-left active:scale-[.99]"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--sp-chip)] font-display text-[13px] font-bold text-[var(--sp-on-chip)]">
                {spot.group === "Gates" ? spot.name.replace("Gate ", "") : levelChip(spot.level)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-[17px] uppercase tracking-[0.06em] text-[var(--sp-ink)]">
                  {spot.name}
                </span>
                <span className="block truncate text-[11px] text-[var(--sp-muted)]">
                  {spot.level} · {spot.landmark}
                </span>
                <span className="block text-[10px] uppercase tracking-[0.08em] text-[var(--sp-subtle)]">
                  {spot.walk}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-[var(--sp-ink)]" />
            </button>
          ))}

          {spots.length === 0 && (
            <div className="card rounded-2xl p-5 text-center">
              <AlertTriangle className="mx-auto h-7 w-7 text-[var(--sp-brand-ink)]" />
              <p className="mt-2 text-[12.5px] text-[var(--sp-body)]">
                No match for “{query}”. Try “gate”, “clinic”, “lost” or “taxi”.
              </p>
            </div>
          )}
        </div>

        <p className="flex items-start gap-2 px-1 text-[10.5px] leading-relaxed text-[var(--sp-subtle)]">
          <ShieldCheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Directions use terminal landmarks only — no GPS or indoor positioning. Signage and marshals
          always take precedence.
        </p>
      </div>

      <Sheet
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.name ?? ""}
        subtitle={`${selected?.level ?? ""} · ${selected?.walk ?? ""}`}
      >
        {selected && <NavSpotSheet spot={selected} context="navigate" />}
      </Sheet>
    </main>
  );
}
