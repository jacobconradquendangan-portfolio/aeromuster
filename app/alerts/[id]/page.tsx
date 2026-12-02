"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Header from "@/components/header";
import {
  AlertTriangle,
  CheckIcon,
  ChevronRight,
  EvacuationGlyph,
  MapPinIcon,
  RouteIcon,
  ShieldCheckIcon,
} from "@/components/icons";
import { useApp } from "@/lib/app-context";
import type { AlertSeverity } from "@/lib/data";

const severityStyle: Record<AlertSeverity, string> = {
  critical: "border-[var(--sp-brand-line-strong)]/60 bg-[var(--sp-brand-fill)]/20 text-[var(--sp-brand-ink)]",
  high: "border-[var(--sp-warning-line)]/50 bg-[var(--sp-orange-fill)]/15 text-[var(--sp-warning-ink)]",
  moderate: "border-[var(--sp-warning-line)]/50 bg-[var(--sp-warning-fill)]/12 text-[var(--sp-warning-ink)]",
  info: "border-[var(--sp-line-strong)] bg-[var(--sp-tint)] text-[var(--sp-body)]",
};

export default function AlertDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { alerts, acknowledgeAlert, alertStateReady, markNoticeRead } = useApp();
  const alert = alerts.find((item) => item.id === id);
  const alertId = alert?.id;

  useEffect(() => {
    if (alertStateReady && alertId) markNoticeRead(`n-${alertId}`);
  }, [alertStateReady, alertId, markNoticeRead]);

  if (!alertStateReady) {
    return (
      <main className="page-rise">
        <Header title="Alert detail" right="settings" />
        <div className="px-4 pt-6">
          <div className="card rounded-2xl p-5 text-center text-[12px] text-[var(--sp-muted)]">
            Loading alert…
          </div>
        </div>
      </main>
    );
  }

  if (!alert) {
    return (
      <main className="page-rise">
        <Header title="Alert" right="settings" />
        <div className="px-4 pt-6">
          <div className="card rounded-2xl p-5 text-center">
            <AlertTriangle className="mx-auto h-8 w-8 text-[var(--sp-brand-ink)]" />
            <p className="mt-2 font-display text-lg uppercase tracking-[0.08em] text-[var(--sp-ink)]">
              Alert not found
            </p>
            <p className="mt-1 text-[12px] leading-relaxed text-[var(--sp-muted)]">
              This alert may have expired or been replaced. Open the alert list for the current
              notices.
            </p>
            <Link
              href="/alerts"
              className="ribbon mt-4 inline-flex h-10 items-center rounded-xl px-4 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[var(--sp-on-brand)]"
            >
              All alerts
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page-rise">
      <Header title="Alert detail" subtitle={alert.source} right="settings" />

      <div className="space-y-3 px-4 pt-4">
        <div className="card rounded-2xl p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] ${severityStyle[alert.severity]}`}
            >
              {alert.severity} severity
            </span>
            <span className="rounded border border-[var(--sp-line-strong)] px-2 py-0.5 text-[10px] uppercase tracking-[0.08em] text-[var(--sp-body)]">
              Official · simulated
            </span>
            {alert.test && (
              <span className="rounded border border-[var(--sp-warning-line)]/40 bg-[var(--sp-warning-fill)]/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.08em] text-[var(--sp-warning-ink)]">
                Test alert
              </span>
            )}
          </div>

          <h1 className="mt-2.5 font-display text-[22px] font-semibold uppercase leading-tight tracking-[0.04em] text-[var(--sp-ink)]">
            {alert.headline}
          </h1>

          <dl className="mt-3 space-y-1.5 text-[11.5px]">
            <div className="flex gap-2">
              <dt className="w-24 shrink-0 uppercase tracking-[0.08em] text-[var(--sp-muted)]">Type</dt>
              <dd className="text-[var(--sp-body)]">{alert.kindLabel}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-24 shrink-0 uppercase tracking-[0.08em] text-[var(--sp-muted)]">Issued</dt>
              <dd className="text-[var(--sp-body)]">{alert.issuedAt}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-24 shrink-0 uppercase tracking-[0.08em] text-[var(--sp-muted)]">Area</dt>
              <dd className="text-[var(--sp-body)]">{alert.area}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-24 shrink-0 uppercase tracking-[0.08em] text-[var(--sp-muted)]">Authority</dt>
              <dd className="text-[var(--sp-body)]">{alert.source}</dd>
            </div>
          </dl>

          <div className="mt-4 rounded-xl bg-[var(--sp-brand-strong)] p-3.5 text-[var(--sp-on-brand)]">
            <p className="flex items-center gap-2 font-display text-sm uppercase tracking-[0.1em]">
              <ShieldCheckIcon className="h-4 w-4" /> Instructions
            </p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--sp-on-brand)]">{alert.instructions}</p>
          </div>

          <button
            type="button"
            onClick={() => acknowledgeAlert(alert.id)}
            disabled={alert.acknowledged}
            className={`mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-[12px] font-semibold uppercase tracking-[0.08em] ${
              alert.acknowledged
                ? "border border-[var(--sp-success-line)]/40 bg-[var(--sp-success-fill)]/10 text-[var(--sp-success-ink)]"
                : "ribbon text-[var(--sp-on-brand)] active:scale-[.99]"
            }`}
          >
            {alert.acknowledged ? (
              <>
                <CheckIcon className="h-4 w-4" /> Acknowledged
              </>
            ) : (
              "Acknowledge alert"
            )}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <Link href="/evacuation" className="card rounded-2xl p-3.5 active:scale-[.99]">
            <span className="tile grid h-10 w-10 place-items-center rounded-xl">
              <EvacuationGlyph className="h-8 w-8" />
            </span>
            <span className="mt-2 block font-display text-base uppercase tracking-[0.06em] text-[var(--sp-ink)]">
              Evacuation
            </span>
            <span className="block text-[10.5px] text-[var(--sp-muted)]">Steps and assembly area</span>
          </Link>
          <Link href="/map" className="card rounded-2xl p-3.5 active:scale-[.99]">
            <span className="tile grid h-10 w-10 place-items-center rounded-xl text-[var(--sp-brand)]">
              <MapPinIcon className="h-5 w-5" />
            </span>
            <span className="mt-2 block font-display text-base uppercase tracking-[0.06em] text-[var(--sp-ink)]">
              Emergency map
            </span>
            <span className="block text-[10.5px] text-[var(--sp-muted)]">Exits for your level</span>
          </Link>
          <Link href="/navigate" className="card rounded-2xl p-3.5 active:scale-[.99]">
            <span className="tile grid h-10 w-10 place-items-center rounded-xl text-[var(--sp-brand)]">
              <RouteIcon className="h-5 w-5" />
            </span>
            <span className="mt-2 block font-display text-base uppercase tracking-[0.06em] text-[var(--sp-ink)]">
              Navigation
            </span>
            <span className="block text-[10.5px] text-[var(--sp-muted)]">Gates and facilities</span>
          </Link>
          <Link href="/recovery" className="card rounded-2xl p-3.5 active:scale-[.99]">
            <span className="tile grid h-10 w-10 place-items-center rounded-xl text-[var(--sp-brand)]">
              <ShieldCheckIcon className="h-5 w-5" />
            </span>
            <span className="mt-2 block font-display text-base uppercase tracking-[0.06em] text-[var(--sp-ink)]">
              Recovery plan
            </span>
            <span className="block text-[10.5px] text-[var(--sp-muted)]">After the incident</span>
            <ChevronRight className="mt-1 h-3 w-3 text-[var(--sp-ink)]" />
          </Link>
        </div>

        <p className="flex items-start gap-2 px-1 text-[10.5px] leading-relaxed text-[var(--sp-subtle)]">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Simulated alert for prototype evaluation. In a real incident always follow airport marshals
          and uniformed personnel over this app.
        </p>
      </div>
    </main>
  );
}
