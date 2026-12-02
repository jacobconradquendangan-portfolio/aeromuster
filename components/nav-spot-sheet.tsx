"use client";

import Link from "next/link";
import { AlertTriangle, ChevronRight, LayersIcon, MapPinIcon } from "@/components/icons";
import { mapFloors, type NavSpot } from "@/lib/data";

export default function NavSpotSheet({
  spot,
  context,
}: {
  spot: NavSpot;
  context: "navigate" | "map";
}) {
  const floor = mapFloors.find((item) => item.id === spot.floor);

  return (
    <div className="pb-2">
      <p className="flex items-start gap-2 rounded-xl border border-[var(--sp-line)] bg-[var(--sp-tint)] p-3 text-[12px] leading-relaxed text-[var(--sp-body)]">
        <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sp-brand-ink)]" />
        {spot.landmark}
      </p>

      {context === "map" ? (
        <>
          {floor && (
            <div className="mt-3 rounded-xl border border-[var(--sp-brand-line)]/25 bg-[var(--sp-brand-fill)]/10 p-3">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--sp-brand-ink)]">
                <LayersIcon className="h-3.5 w-3.5" /> {floor.short} · emergency plan
              </p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-[var(--sp-body)]">{floor.detail}</p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-[var(--sp-body)]">
                The red dashed routes show the way out. If marshals give different instructions, follow
                them.
              </p>
            </div>
          )}

          <Link
            href={`/navigate?spot=${spot.id}`}
            className="mt-4 flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--sp-brand-line)]/40 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[var(--sp-brand-ink)]"
          >
            Directions
            <ChevronRight className="h-4 w-4" />
          </Link>

          <p className="mt-3 text-[10.5px] leading-relaxed text-[var(--sp-subtle)]">
            Walking directions open on the Navigate screen. This card only marks the spot on the plan.
          </p>
        </>
      ) : (
        <>
          <p className="mt-3 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--sp-muted)]">
            Step-by-step
          </p>
          <ol className="mt-2 space-y-3">
            {spot.directions.map((step, index) => (
              <li key={step} className="flex gap-3">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--sp-brand-fill)] font-display text-[12px] font-semibold text-[var(--sp-on-brand)]">
                  {index + 1}
                </span>
                <p className="text-[12.5px] leading-relaxed text-[var(--sp-body)]">{step}</p>
              </li>
            ))}
          </ol>

          {spot.point && (
            <Link
              href={`/map?spot=${spot.id}`}
              className="mt-4 flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--sp-brand-line)]/40 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[var(--sp-brand-ink)]"
            >
              <MapPinIcon className="h-4 w-4" /> Show on map
            </Link>
          )}

          <Link
            href="/map"
            className="mt-2.5 flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--sp-line)] text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[var(--sp-body)]"
          >
            <AlertTriangle className="h-4 w-4" /> Emergency exits instead
          </Link>

          <p className="mt-3 text-[10.5px] leading-relaxed text-[var(--sp-subtle)]">
            Routine navigation only. Evacuation routes are shown on the Emergency Map and can differ
            from this path.
          </p>
        </>
      )}
    </div>
  );
}
