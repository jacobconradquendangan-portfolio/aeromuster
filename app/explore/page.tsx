"use client";

import Link from "next/link";
import { useState } from "react";
import Header from "@/components/header";
import ChatBar from "@/components/chat-bar";
import ExploreMap from "@/components/explore-map";
import { ChevronRight, MapPinIcon, RouteIcon, XIcon } from "@/components/icons";
import { exploreSpots } from "@/lib/data";

export default function ExplorePage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = exploreSpots.find((spot) => spot.id === selectedId) ?? null;

  return (
    <main className="page-rise">
      <Header subtitle="Airport Emergency Services" right="avatar" />

      <div className="space-y-3 px-4 pt-4">
        <ChatBar />

        <ExploreMap selectedId={selectedId} onSelect={setSelectedId} />

        <p className="px-1 text-[10px] leading-snug text-[var(--sp-subtle)]">
          Pin positions are approximate. All tagged places are shown for demo purposes only.
        </p>

        {selected ? (
          <div className="card animate-[rise_.25s_ease-out] rounded-2xl p-4">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--sp-brand-fill)]/15 text-[var(--sp-brand-ink)]">
                <MapPinIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-lg uppercase tracking-[0.06em] text-[var(--sp-ink)]">
                  {selected.label}
                </h2>
                <p className="mt-1 text-[12px] leading-relaxed text-[var(--sp-muted)]">
                  {selected.description}
                </p>
                {selected.href && (
                  <Link
                    href={selected.href}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--sp-brand-ink)]"
                  >
                    Open details <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Hide details"
                className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--sp-tint)] text-[var(--sp-muted)]"
              >
                <XIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--sp-line)] bg-[var(--sp-surface)]/80 px-4 py-3">
            <p className="text-[11px] leading-snug text-[var(--sp-muted)]">
              Tap a pin for terminal, parking and facility directions. The base map needs a
              connection — emergency plans stay offline.
            </p>
            <Link
              href="/map"
              className="shrink-0 rounded-full border border-[var(--sp-brand-line)]/40 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--sp-brand-ink)]"
            >
              Emergency map
            </Link>
          </div>
        )}

        <Link
          href="/navigate"
          className="card flex items-center gap-3 rounded-2xl p-3.5 active:scale-[.99]"
        >
          <span className="tile grid h-11 w-11 shrink-0 place-items-center rounded-xl text-[var(--sp-brand)]">
            <RouteIcon className="h-6 w-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[17px] uppercase tracking-[0.06em] text-[var(--sp-ink)]">
              Gate & facility directions
            </span>
            <span className="block text-[11px] text-[var(--sp-muted)]">
              Routine navigation — not an evacuation route
            </span>
          </span>
          <ChevronRight className="h-4 w-4 text-[var(--sp-ink)]" />
        </Link>

        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href="/map"
            className="card rounded-xl px-3.5 py-3 active:scale-[.99]"
          >
            <p className="font-display text-base uppercase tracking-[0.08em] text-[var(--sp-body)]">
              Floor plans
            </p>
            <p className="mt-0.5 text-[10.5px] leading-snug text-[var(--sp-muted)]">Levels 1–3 exits</p>
          </Link>
          <Link
            href="/evacuation"
            className="card rounded-xl px-3.5 py-3 active:scale-[.99]"
          >
            <p className="font-display text-base uppercase tracking-[0.08em] text-[var(--sp-body)]">
              Assembly areas
            </p>
            <p className="mt-0.5 text-[10.5px] leading-snug text-[var(--sp-muted)]">Evacuation points</p>
          </Link>
        </div>
      </div>
    </main>
  );
}
