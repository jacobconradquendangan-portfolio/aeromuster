"use client";

import { useState } from "react";
import Link from "next/link";
import appPackage from "../package.json";

const appVersion: string = appPackage.version;
import Sheet from "@/components/sheet";
import { useApp } from "@/lib/app-context";
import {
  BellIcon,
  ChevronRight,
  ClipboardIcon,
  ExploreIcon,
  LogoutIcon,
    MapPinIcon,
  MoonIcon,
  ShieldCheckIcon,
  AlertTriangle,
} from "@/components/icons";
import { startOnboardingTour } from "@/components/onboarding-tour";

function Toggle({
  checked,
  onChange,
  label,
  description,
  icon,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      role="switch"
      aria-checked={checked}
      className="flex w-full items-center gap-3 rounded-2xl border border-[var(--sp-line)] bg-[var(--sp-tint)] p-3.5 text-left active:scale-[.99]"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--sp-chip)] text-[var(--sp-brand)]">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-[var(--sp-ink)]">{label}</span>
        <span className="block text-[11px] leading-snug text-[var(--sp-muted)]">{description}</span>
      </span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-[var(--sp-brand-fill)]" : "bg-[var(--sp-track)]"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-[var(--sp-knob)] shadow transition-transform ${
            checked ? "translate-x-[22px]" : "translate-x-0.5"
          }`}
        />
      </span>
    </button>
  );
}

export default function SettingsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const {
    settings,
    toggleSetting,
    theme,
    toggleTheme,
    role,
    setRole,
    resetDemoData,
  } = useApp();
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  return (
    <Sheet open={open} onClose={onClose} title="Settings"       subtitle="SafePass · Clark International Airport">
      <div className="space-y-2.5">
        <Toggle
          label="Emergency alerts"
          description="Push advisories and evacuation notices for CRK."
          checked={settings.alerts}
          onChange={() => toggleSetting("alerts")}
          icon={<BellIcon className="h-5 w-5" />}
        />
        <Toggle
          label="Larger text"
          description="Increase text size across the app."
          checked={settings.largeText}
          onChange={() => toggleSetting("largeText")}
          icon={<ShieldCheckIcon className="h-5 w-5" />}
        />
        <Toggle
          label="Dark theme"
          description="Switch to the low-light control-room palette. Light is the default."
          checked={theme === "dark"}
          onChange={toggleTheme}
          icon={<MoonIcon className="h-5 w-5" />}
        />
      </div>

      <button
        type="button"
        onClick={() => {
          onClose();
          startOnboardingTour();
        }}
        className="mt-3 flex w-full items-center justify-between gap-2 rounded-2xl border border-[var(--sp-line)] bg-[var(--sp-tint)] p-3.5 text-left"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--sp-chip)] text-[var(--sp-brand)]">
            <ExploreIcon className="h-5 w-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-[var(--sp-ink)]">Replay app tour</span>
            <span className="block text-[11px] leading-snug text-[var(--sp-muted)]">
              Review the offline introduction.
            </span>
          </span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-[var(--sp-body)]" />
      </button>

      <div className="mt-5">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--sp-muted)]">
          View as
        </p>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {(
            [
              { id: "passenger", label: "Passenger" },
              { id: "admin", label: "Alert administrator" },
            ] as const
          ).map((item) => {
            const active = role === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setRole(item.id)}
                className={`rounded-xl border px-2.5 py-2.5 text-left text-[11.5px] font-semibold transition ${
                  active
                    ? "border-[var(--sp-brand-line-strong)]/60 bg-[var(--sp-brand-fill)]/15 text-[var(--sp-ink)]"
                    : "border-[var(--sp-line)] bg-[var(--sp-tint)] text-[var(--sp-muted)]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-[10.5px] leading-relaxed text-[var(--sp-subtle)]">
          The paper defines three roles: passenger or tourist, authorized alert administrator, and
          designated assistance recipient. The recipient is your saved emergency contact. Role
          selection applies to this tab; incoming SOS requests appear on the Alert Center dashboard.
        </p>
        <Link
          href="/admin/alerts"
          onClick={onClose}
          className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-[var(--sp-line)] bg-[var(--sp-tint)] px-3.5 py-2.5 text-[12px] font-semibold text-[var(--sp-ink)]"
        >
          <span className="flex items-center gap-2">
            <ClipboardIcon className="h-4 w-4 text-[var(--sp-brand-ink)]" /> Alert administrator console
          </span>
          <ChevronRight className="h-3.5 w-3.5 text-[var(--sp-body)]" />
        </Link>
        <Link
          href="/alerts"
          onClick={onClose}
          className="mt-1.5 flex items-center justify-between gap-2 rounded-xl border border-[var(--sp-line)] bg-[var(--sp-tint)] px-3.5 py-2.5 text-[12px] font-semibold text-[var(--sp-ink)]"
        >
          <span className="flex items-center gap-2">
            <BellIcon className="h-4 w-4 text-[var(--sp-brand-ink)]" /> Passenger alert list
          </span>
          <ChevronRight className="h-3.5 w-3.5 text-[var(--sp-body)]" />
        </Link>
      </div>

      <div className="mt-5 rounded-2xl border border-[var(--sp-line)] bg-[var(--sp-tint)] p-4">
        <div className="flex items-center gap-2 text-[var(--sp-ink)]">
          <MapPinIcon className="h-4 w-4" />
          <span className="text-sm font-semibold">Offline safety content</span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--sp-muted)]">
          The Emergency Map, Evacuation steps, Navigate directory and Alert list are cached after the
          first visit, so the floor plans stay available when the terminal network is down.
        </p>
      </div>

      <div className="mt-2.5 rounded-2xl border border-[var(--sp-line)] bg-[var(--sp-tint)] p-4">
        <div className="flex items-center gap-2 text-[var(--sp-ink)]">
          <AlertTriangle className="h-4 w-4" />
          <span className="text-sm font-semibold">Prototype scope</span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--sp-muted)]">
          Simulated environment only. The app is not connected to airport alarms, emergency dispatch,
          live flight data or indoor positioning, and no real emergency is triggered from it. All maps,
          alerts and hotlines are fictional placeholders that must be validated by airport management
          before any real-world pilot.
        </p>
      </div>

      <div className="mt-2.5 rounded-2xl border border-[var(--sp-line)] bg-[var(--sp-tint)] p-4">
        <div className="flex items-center gap-2 text-[var(--sp-ink)]">
          <ShieldCheckIcon className="h-4 w-4" />
          <span className="text-sm font-semibold">Data privacy</span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--sp-muted)]">
          Profile details and photos stay in IndexedDB on this device. Alerts, notices, and
          administrator activity are stored in this browser&apos;s local storage. SOS requests are
          session-only. SafePass does not read device location or upload personal data. Reset demo
          data restores the sample profile and demo content.
        </p>
        {resetError && (
          <p role="alert" className="mt-2 text-xs text-[var(--sp-brand-ink)]">
            {resetError}
          </p>
        )}
        <button
          type="button"
          onClick={async () => {
            if (!confirmReset) {
              setConfirmReset(true);
              setResetError(null);
              return;
            }
            try {
              await resetDemoData();
              setConfirmReset(false);
              setResetError(null);
            } catch (error) {
              console.error("Could not reset SafePass demo data.", error);
              setResetError("Could not reset saved profile data. Please try again.");
            }
          }}
          className="mt-2.5 flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-[var(--sp-brand-line)]/40 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--sp-brand-ink)]"
        >
          <LogoutIcon className="h-3.5 w-3.5" />
          {confirmReset ? "Tap again to confirm reset" : "Reset demo data"}
        </button>
      </div>

      <p className="mt-5 text-center text-[11px] leading-relaxed text-[var(--sp-subtle)]">
        SafePass v{appVersion} · Passenger safety companion
        <br />
        Demo build — hotlines are fictional and nothing here dials a real emergency service.
      </p>
    </Sheet>
  );
}
