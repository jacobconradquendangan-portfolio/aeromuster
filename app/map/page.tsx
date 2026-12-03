"use client";

import { useSearchParams } from "next/navigation";
import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Header from "@/components/header";
import ChatBar from "@/components/chat-bar";
import Sheet from "@/components/sheet";
import NavSpotSheet from "@/components/nav-spot-sheet";
import TerminalPlan from "@/components/terminal-plan";
import {
  AlertTriangle,
  CheckIcon,
  ChevronDown,
  LayersIcon,
  MapPinIcon,
  ShieldCheckIcon,
} from "@/components/icons";
import {
  mapFloors,
  mapPins,
  navSpots,
  type FloorId,
  type MapPin,
  type MapPinKind,
  type NavSpot,
} from "@/lib/data";

type PinCategory = "gates" | "equipment" | "exits";

const pinCategory = (kind: MapPinKind): PinCategory =>
  kind === "gate"
    ? "gates"
    : kind === "extinguisher" || kind === "hose" || kind === "aed"
      ? "equipment"
      : "exits";

const filters: { id: PinCategory; label: string }[] = [
  { id: "gates", label: "Gates" },
  { id: "equipment", label: "Fire & first aid" },
  { id: "exits", label: "Exits" },
];

function SpotParamWatcher({
  onSpot,
  onFloor,
}: {
  onSpot: (id: string) => void;
  onFloor: (id: FloorId) => void;
}) {
  const params = useSearchParams();
  const spot = params.get("spot");
  const floor = params.get("floor");

  useEffect(() => {
    if (spot) onSpot(spot);
  }, [spot, onSpot]);

  useEffect(() => {
    if (floor === "12" || floor === "3") onFloor(floor);
  }, [floor, onFloor]);

  return null;
}

export default function MapPage() {
  const [floorId, setFloorId] = useState<FloorId>("12");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selected, setSelected] = useState<MapPin | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [dragging, setDragging] = useState(false);
  const [visible, setVisible] = useState<Record<PinCategory, boolean>>({
    gates: true,
    equipment: true,
    exits: true,
  });

  const scrollerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const centerRef = useRef<{ x: number; y: number } | null>(null);

  const floor = mapFloors.find((item) => item.id === floorId) ?? mapFloors[0];

  const zoomBy = (delta: number) => {
    const next = Math.min(3, Math.max(1, +(zoom + delta).toFixed(1)));
    if (next === zoom) return;
    const el = scrollerRef.current;
    const plan = el?.firstElementChild as HTMLElement | null;
    const marker = highlightId
      ? (el?.querySelector(`[data-pin-id="${highlightId}"]`) as HTMLElement | null)
      : null;
    if (marker && plan) {
      const mark = marker.getBoundingClientRect();
      const box = plan.getBoundingClientRect();
      centerRef.current = {
        x: (mark.left + mark.width / 2 - box.left) / box.width,
        y: (mark.top + mark.height / 2 - box.top) / box.height,
      };
    } else if (el) {
      centerRef.current = {
        x: (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth,
        y: (el.scrollTop + el.clientHeight / 2) / el.scrollHeight,
      };
    } else {
      centerRef.current = null;
    }
    setZoom(next);
  };

  useEffect(() => {
    const center = centerRef.current;
    if (!center) return;
    centerRef.current = null;
    // The browser applies the new percentage width a tick after React commits, so
    // wait for layout before centering, otherwise the scroll offset is clamped to the old width.
    const [aspectWidth, aspectHeight] = floor.aspect.split("/").map((part) => Number(part.trim()));
    const ratio = aspectWidth > 0 && aspectHeight > 0 ? aspectWidth / aspectHeight : 1000 / 640;
    const timer = setTimeout(() => {
      const el = scrollerRef.current;
      if (!el) return;
      const planWidth = el.clientWidth * zoom;
      const planHeight = planWidth / ratio;
      el.scrollLeft = center.x * planWidth - el.clientWidth / 2;
      el.scrollTop = center.y * planHeight - el.clientHeight / 2;
    }, 100);
    return () => clearTimeout(timer);
  }, [zoom, floor.aspect]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (zoom <= 1 || event.pointerType !== "mouse" || event.button !== 0) return;
    if ((event.target as HTMLElement).closest("button")) return;
    const el = scrollerRef.current;
    if (!el) return;
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      left: el.scrollLeft,
      top: el.scrollTop,
    };
    try {
      el.setPointerCapture(event.pointerId);
    } catch {
      /* synthetic pointers cannot be captured; dragging still works */
    }
    setDragging(true);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const el = scrollerRef.current;
    if (!drag || !el) return;
    el.scrollLeft = drag.left - (event.clientX - drag.x);
    el.scrollTop = drag.top - (event.clientY - drag.y);
  };

  const endDrag = () => {
    dragRef.current = null;
    setDragging(false);
  };

  const openSpot = useCallback((id: string) => {
    const spot = navSpots.find((item) => item.id === id);
    if (!spot?.floor) return;
    const pin = mapPins.find((item) => item.spotId === spot.id);
    if (!pin) return;
    setFloorId(spot.floor);
    setSelected(pin);
    // Arriving from a link shows the plan with the pin highlighted; the card
    // opens only when the passenger taps the pin.
    setSheetOpen(false);
    setHighlightId(pin.id);
    setZoom(1);
    scrollerRef.current?.scrollTo({ left: 0, top: 0 });
  }, []);

  const selectedSpot: NavSpot | null =
    selected?.spotId ? (navSpots.find((spot) => spot.id === selected.spotId) ?? null) : null;

  const highlightPin =
    mapPins.find((pin) => pin.id === highlightId && pin.floor === floorId) ?? null;

  const pins = mapPins.filter(
    (pin) => pin.floor === floorId && visible[pinCategory(pin.kind)],
  );

  return (
    <main className="page-rise">
      <Suspense fallback={null}>
        <SpotParamWatcher onSpot={openSpot} onFloor={setFloorId} />
      </Suspense>

      <Header title="Airport Emergency Map" right="settings" />

      <div className="space-y-3 px-4 pt-4">
        <ChatBar />

        <div className="plan-frame relative overflow-hidden rounded-2xl border border-[var(--sp-line)] bg-[var(--sp-chip)]">
          <div
            ref={scrollerRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            style={{ aspectRatio: "1000 / 640" }}
            className={`no-scrollbar overflow-auto overscroll-contain ${
              zoom > 1 ? (dragging ? "cursor-grabbing" : "cursor-grab") : "cursor-default"
            }`}
          >
            <div style={{ width: `${zoom * 100}%`, minWidth: "100%" }}>
              <TerminalPlan
                floor={floor}
                pins={pins}
                selectedId={selected?.id ?? null}
                highlightId={highlightId}
                onPinSelect={(pin) => {
                  setSelected(pin);
                  setSheetOpen(true);
                  setHighlightId(null);
                }}
              />
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-[var(--sp-line)]/50 bg-[var(--sp-chip)] px-3 py-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => zoomBy(-0.5)}
                disabled={zoom <= 1}
                aria-label="Zoom out"
                className="grid h-8 w-8 place-items-center rounded-md border border-[var(--sp-line)]/25 bg-[var(--sp-knob)] text-base leading-none text-[var(--sp-on-chip)] disabled:opacity-35 active:scale-95"
              >
                −
              </button>
              <span className="w-11 text-center text-[10.5px] font-semibold tabular-nums text-[var(--sp-on-chip)]">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => zoomBy(0.5)}
                disabled={zoom >= 3}
                aria-label="Zoom in"
                className="grid h-8 w-8 place-items-center rounded-md border border-[var(--sp-line)]/25 bg-[var(--sp-knob)] text-base leading-none text-[var(--sp-on-chip)] disabled:opacity-35 active:scale-95"
              >
                +
              </button>
            </div>
            <p className="text-[9.5px] uppercase tracking-[0.1em] text-[var(--sp-muted)]">
              Zoom · drag to pan
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-[var(--sp-warning-line)]/35 bg-[var(--sp-warning-fill)]/10 p-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sp-warning-ink)]" />
          <p className="text-[11px] leading-relaxed text-[var(--sp-warning-ink)]">
            Illustrative map only. This schematic does not show the real airport layout or your live
            location. Map markers and routes are simulated.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="flex flex-1 items-center gap-2.5 rounded-xl border border-[var(--sp-brand-line)]/30 bg-[var(--sp-bg)]/90 px-3 py-2.5 text-left active:scale-95"
          >
            <LayersIcon className="h-5 w-5 shrink-0 text-[var(--sp-brand-ink)]" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-display text-sm uppercase leading-none tracking-[0.08em] text-[var(--sp-ink)]">
                {floor.label}
              </span>
              <span className="mt-1 block text-[9px] uppercase tracking-[0.1em] text-[var(--sp-muted)]">
                Change floor
              </span>
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-[var(--sp-body)]" />
          </button>

          <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--sp-line)] bg-[var(--sp-tint)] px-2.5 py-3 text-[10px] uppercase tracking-[0.06em] text-[var(--sp-ink)]">
            <span className="h-1.5 w-6 rounded-full bg-[var(--sp-brand-fill)]" />
            Evacuation route
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {filters.map((filter) => {
            const active = visible[filter.id];
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() =>
                  setVisible((current) => ({ ...current, [filter.id]: !current[filter.id] }))
                }
                aria-pressed={active}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-[10.5px] uppercase tracking-[0.06em] ${
                  active
                    ? "border-[var(--sp-brand-line)]/60 bg-[var(--sp-brand-fill)]/15 text-[var(--sp-body)]"
                    : "border-[var(--sp-line)] bg-[var(--sp-tint)] text-[var(--sp-muted)]"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {highlightPin && (
          <div className="flex items-start gap-2 rounded-xl border border-[var(--sp-brand-line)]/35 bg-[var(--sp-brand-fill)]/10 p-3 text-[11.5px] leading-relaxed text-[var(--sp-ink)]">
            <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sp-brand-ink)]" />
            <span>
              <span className="font-semibold">{highlightPin.name}</span> is highlighted on the{" "}
              {floor.label} plan. Tap the pin to open its location card.
            </span>
          </div>
        )}

        <p className="px-1 text-[10.5px] leading-relaxed text-[var(--sp-muted)]">
          Tap a numbered gate or a safety marker for its location.{" "}
          <span className="text-[var(--sp-brand-ink)]">E</span> extinguisher ·{" "}
          <span className="text-[var(--sp-brand-ink)]">H</span> hose reel ·{" "}
          <span className="text-[var(--sp-brand-ink)]">A</span> AED
        </p>

        <div className="card rounded-2xl p-4">
          <div className="flex items-center gap-2">
            <MapPinIcon className="h-4 w-4 text-[var(--sp-brand-ink)]" />
            <p className="font-display text-base uppercase tracking-[0.1em] text-[var(--sp-ink)]">
              Offline access
            </p>
          </div>
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-[var(--sp-success-line)]/25 bg-[var(--sp-success-fill)]/10 p-3">
            <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sp-success-ink)]" />
            <p className="text-[11px] leading-relaxed text-[var(--sp-success-ink)]">
              This map is saved on your device and works without a signal. In an emergency, follow
              airport signage and marshals.
            </p>
          </div>
        </div>
      </div>

      <Sheet
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Choose a floor"
        subtitle="Emergency exits and assembly routes"
      >
        <div className="space-y-2.5 pb-2">
          {mapFloors.map((item) => {
            const active = item.id === floorId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setFloorId(item.id);
                  setSelected(null);
                  setSheetOpen(false);
                  setHighlightId(null);
                  setZoom(1);
                  setPickerOpen(false);
                  scrollerRef.current?.scrollTo({ left: 0, top: 0 });
                }}
                className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition active:scale-[.99] ${
                  active
                    ? "border-[var(--sp-brand-line-strong)]/60 bg-[var(--sp-brand-fill)]/10"
                    : "border-[var(--sp-line)] bg-[var(--sp-tint)]"
                }`}
              >
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl font-display text-sm font-semibold ${
                    active ? "bg-[var(--sp-brand-fill)] text-[var(--sp-on-brand)]" : "bg-[var(--sp-chip)] text-[var(--sp-on-chip)]"
                  }`}
                >
                  {item.short}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 font-display text-lg uppercase tracking-[0.06em] text-[var(--sp-ink)]">
                    {item.label}
                    {active && <CheckIcon className="h-4 w-4 text-[var(--sp-brand-ink)]" />}
                  </span>
                  <span className="mt-0.5 block text-[11.5px] leading-relaxed text-[var(--sp-muted)]">
                    {item.detail}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </Sheet>

      {selectedSpot ? (
        <Sheet
          open={sheetOpen}
          onClose={() => {
            setSheetOpen(false);
            setSelected(null);
          }}
          title={selectedSpot.name}
          subtitle={`${selectedSpot.level} · ${selectedSpot.walk}`}
        >
          <NavSpotSheet spot={selectedSpot} context="map" />
        </Sheet>
      ) : (
        <Sheet
          open={sheetOpen && selected !== null}
          onClose={() => {
            setSheetOpen(false);
            setSelected(null);
          }}
          title={selected?.name ?? ""}
          subtitle={selected ? floor.label : undefined}
        >
          {selected && (
            <div className="pb-2">
              {selected.nearest && (
                <p className="mb-2 flex items-start gap-2 rounded-xl border border-[var(--sp-line)] bg-[var(--sp-tint)] p-3 text-[12px] leading-relaxed text-[var(--sp-body)]">
                  <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sp-brand-ink)]" />
                  <span>
                    <span className="text-[var(--sp-muted)]">Nearest landmark:</span> {selected.nearest}
                  </span>
                </p>
              )}
              <div className="rounded-xl border border-[var(--sp-warning-line)]/30 bg-[#e0912a]/10 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--sp-warning-ink)]">
                  Simulated position
                </p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--sp-warning-ink)]">{selected.note}</p>
              </div>
              <p className="mt-3 flex items-start gap-2 text-[10.5px] leading-relaxed text-[var(--sp-subtle)]">
                <ShieldCheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Equipment locations are simulated for this prototype. Confirm with airport signage or
                a marshal before relying on them.
              </p>
            </div>
          )}
        </Sheet>
      )}

    </main>
  );
}
